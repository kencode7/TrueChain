import { QUICKNODE_RPC } from '../config';

const cache = new Map();
const CACHE_TTL = 30_000; // 30 seconds

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
  // Limit cache size
  if (cache.size > 200) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
}

let reqId = 1;

export async function rpc(method, params = []) {
  const cacheKey = `${method}:${JSON.stringify(params)}`;
  const cached = getCached(cacheKey);
  if (cached !== null) return cached;

  const response = await fetch(QUICKNODE_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: reqId++, method, params }),
  });

  if (!response.ok) {
    throw new Error(`RPC error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || `RPC error code ${data.error.code}`);
  }

  setCache(cacheKey, data.result);
  return data.result;
}

export async function getAccountInfo(address) {
  const result = await rpc('getAccountInfo', [address, { encoding: 'base58', commitment: 'confirmed' }]);
  return result?.value ?? null;
}

export async function getBalance(address) {
  const result = await rpc('getBalance', [address, { commitment: 'confirmed' }]);
  return (result?.value ?? result ?? 0) / 1e9;
}

export async function getSignaturesForAddress(address, options = {}) {
  const params = [address, { limit: 100, commitment: 'confirmed', ...options }];
  return await rpc('getSignaturesForAddress', params) ?? [];
}

export async function getTransaction(signature) {
  const cacheKey = `tx:${signature}`;
  const cached = getCached(cacheKey);
  if (cached !== null) return cached;

  const result = await rpc('getTransaction', [
    signature,
    { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' },
  ]);

  if (result) setCache(cacheKey, result);
  return result;
}

export async function getTokenAccountsByOwner(address) {
  const result = await rpc('getTokenAccountsByOwner', [
    address,
    { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
    { encoding: 'jsonParsed', commitment: 'confirmed' },
  ]);
  return result?.value ?? [];
}

export async function getSlot() {
  return await rpc('getSlot', [{ commitment: 'confirmed' }]);
}

export async function getMultipleAccounts(addresses) {
  if (!addresses.length) return [];
  const result = await rpc('getMultipleAccounts', [addresses, { commitment: 'confirmed' }]);
  return result?.value ?? [];
}
