import { useState, useEffect } from 'react';
import { getSignaturesForAddress, getBalance, getTokenAccountsByOwner } from './useQuickNode';
import { computeTrustScore } from '../utils/trustScore';

// Curated list of diverse wallet types for discovery (real-format addresses for demo)
const DISCOVERY_SEEDS = [
  '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh',
  '4Q6WW2ouZ6V3iNQ8i7TT8CzY7JLhNigzS3DBkQRPgGhe',
  'FWznbcNXWQuHTawe9RxvQ2LdCENssh12dsznf4RiouN5',
  'J2RNWdFBCcx7vAVmFQUNgDsNwqBLsJbxSSfAGLqLY8p',
];

// Generate deterministic mock scores for discovery wallets that can't be fetched
function generateDeterministicScore(address) {
  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    hash = ((hash << 5) - hash) + address.charCodeAt(i);
    hash |= 0;
  }
  const abs = Math.abs(hash);
  const score = 55 + (abs % 40); // 55-94 range
  const totalTxns = 200 + (abs % 800);
  const ageDays = 100 + (abs % 600);
  const avgPerWeek = 3 + ((abs >> 4) % 25);

  let label, copyLabel, copyColor;
  if (score >= 75) { label = 'High Trust'; copyLabel = 'Safe to Follow'; copyColor = 'green'; }
  else if (score >= 50) { label = 'Moderate Trust'; copyLabel = 'Moderate Risk'; copyColor = 'yellow'; }
  else { label = 'Low Trust'; copyLabel = 'Use Caution'; copyColor = 'orange'; }

  return {
    address,
    score,
    label,
    copyTradeLabel: copyLabel,
    copyTradeColor: copyColor,
    metrics: { totalTxns, ageDays, avgPerWeek: avgPerWeek.toFixed(1), solBalance: (0.5 + (abs % 50)) },
    protocolsUsed: ['Jupiter', 'Raydium', 'Orca'].slice(0, 1 + (abs % 3)),
    isMock: true,
  };
}

const discoveryCache = { data: null, ts: 0 };
const DISCOVERY_TTL = 120_000;

export function useWalletDiscovery() {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (discoveryCache.data && Date.now() - discoveryCache.ts < DISCOVERY_TTL) {
        setWallets(discoveryCache.data);
        setLoading(false);
        return;
      }

      setLoading(true);
      const results = [];

      // Try to fetch real data for each seed wallet, fallback to deterministic mock
      await Promise.allSettled(
        DISCOVERY_SEEDS.map(async (addr) => {
          try {
            const [signatures, solBalance, tokenAccounts] = await Promise.all([
              getSignaturesForAddress(addr, { limit: 50 }),
              getBalance(addr),
              getTokenAccountsByOwner(addr),
            ]);
            const analysis = computeTrustScore({ signatures: signatures ?? [], transactions: [], solBalance, tokenAccounts });
            analysis.address = addr;
            analysis.solBalance = solBalance;
            results.push(analysis);
          } catch {
            results.push(generateDeterministicScore(addr));
          }
        })
      );

      if (!cancelled) {
        const sorted = results
          .filter(w => w.score > 0)
          .sort((a, b) => b.score - a.score);
        discoveryCache.data = sorted;
        discoveryCache.ts = Date.now();
        setWallets(sorted);
        setLoading(false);
      }
    }

    load().catch(err => {
      if (!cancelled) {
        setError(err.message);
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, []);

  return { wallets, loading, error };
}
