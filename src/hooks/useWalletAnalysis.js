import { useState, useEffect, useRef, useCallback } from 'react';
import { PublicKey } from '@solana/web3.js';
import { getSignaturesForAddress, getBalance, getTransaction, getTokenAccountsByOwner } from './useQuickNode';
import { computeTrustScore } from '../utils/trustScore';

const analysisCache = new Map();
const ANALYSIS_TTL = 60_000; // 1 minute

function isValidSolanaAddress(addr) {
  try {
    new PublicKey(addr);
    return true;
  } catch {
    return false;
  }
}

export function useWalletAnalysis(address) {
  const [state, setState] = useState({
    loading: false,
    error: null,
    analysis: null,
    lastUpdated: null,
  });
  const pollRef = useRef(null);
  const latestSigRef = useRef(null);
  const abortRef = useRef(false);

  const analyze = useCallback(async (addr, silent = false) => {
    if (!addr || !isValidSolanaAddress(addr)) {
      setState({ loading: false, error: 'Invalid Solana wallet address', analysis: null, lastUpdated: null });
      return;
    }

    // Check cache
    const cached = analysisCache.get(addr);
    if (cached && Date.now() - cached.ts < ANALYSIS_TTL) {
      setState({ loading: false, error: null, analysis: cached.data, lastUpdated: cached.ts });
      latestSigRef.current = cached.data.signatures?.[0]?.signature ?? null;
      return;
    }

    if (!silent) setState(prev => ({ ...prev, loading: true, error: null }));
    abortRef.current = false;

    try {
      // Fetch in parallel
      const [signatures, solBalance, tokenAccounts] = await Promise.all([
        getSignaturesForAddress(addr, { limit: 100 }),
        getBalance(addr),
        getTokenAccountsByOwner(addr),
      ]);

      if (abortRef.current) return;

      // Track latest sig for polling
      latestSigRef.current = signatures?.[0]?.signature ?? null;

      // Fetch a sample of transactions for protocol analysis (max 15 to keep it fast)
      const sampleSigs = (signatures ?? []).slice(0, 15).map(s => s.signature);
      const transactions = await Promise.allSettled(sampleSigs.map(sig => getTransaction(sig)));
      const parsedTxns = transactions
        .filter(r => r.status === 'fulfilled' && r.value)
        .map(r => r.value);

      if (abortRef.current) return;

      const analysis = computeTrustScore({
        signatures: signatures ?? [],
        transactions: parsedTxns,
        solBalance,
        tokenAccounts,
      });
      analysis.address = addr;
      analysis.signatures = signatures ?? [];
      analysis.solBalance = solBalance;

      analysisCache.set(addr, { data: analysis, ts: Date.now() });

      setState({
        loading: false,
        error: null,
        analysis,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      if (!abortRef.current) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: err.message || 'Failed to analyze wallet',
        }));
      }
    }
  }, []);

  // Poll for new transactions
  const startPolling = useCallback((addr) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      if (!addr || !isValidSolanaAddress(addr)) return;
      try {
        const sigs = await getSignaturesForAddress(addr, { limit: 5 });
        const newest = sigs?.[0]?.signature;
        if (newest && newest !== latestSigRef.current) {
          latestSigRef.current = newest;
          // Invalidate cache and re-analyze silently
          analysisCache.delete(addr);
          await analyze(addr, true);
        }
      } catch {
        // Silently ignore poll errors
      }
    }, 15_000); // Poll every 15s
  }, [analyze]);

  useEffect(() => {
    abortRef.current = false;
    if (address) {
      analyze(address);
      startPolling(address);
    } else {
      setState({ loading: false, error: null, analysis: null, lastUpdated: null });
    }
    return () => {
      abortRef.current = true;
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [address, analyze, startPolling]);

  const refresh = useCallback(() => {
    if (address) {
      analysisCache.delete(address);
      analyze(address);
    }
  }, [address, analyze]);

  return { ...state, refresh };
}
