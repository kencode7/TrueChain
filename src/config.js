const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.eitherway.ai';

export const DIALECT_PROXY = `${API_BASE_URL}/api/dialect`;
export const SOLANA_RPC_PROXY = `${API_BASE_URL}/api/solana/rpc`;
export const QUICKNODE_RPC = `${API_BASE_URL}/api/quicknode/rpc/solana`;

// Known DeFi protocols on Solana
export const KNOWN_PROTOCOLS = {
  // Jupiter
  'JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDD33WcGuJB': 'Jupiter',
  'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN': 'Jupiter Token',
  // Raydium
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8': 'Raydium AMM',
  'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK': 'Raydium CLMM',
  // Orca
  '9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP': 'Orca',
  'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc': 'Orca Whirlpool',
  // Marinade
  'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD': 'Marinade Finance',
  // Jito
  'jito8LLRWB7zq1wRHbDnY3gTnRFGqPnfgQKFuBhaSE': 'Jito',
  // Metaplex
  'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s': 'Metaplex',
  // Serum/OpenBook
  'srmqPvymJeFKQ4zGQed1GFppgkRHL9kaELCbyksJtPX': 'Serum DEX',
  'opnb2LAfJYbRMAHHvqjCwQxanZn7n89B2Ij8FLIAtxS': 'OpenBook',
  // Kamino
  'KLend2g3cP87fffoy8q1mQqGKjrL1AyFAzNgk6bFQJn': 'Kamino',
  // Drift
  'dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH': 'Drift Protocol',
  // Tensor
  'TSWAPaqyCSx2KABk68Shruf4rp7CxcAi9UTxtBgS4Zy': 'Tensor',
  // System programs
  '11111111111111111111111111111111': 'System Program',
  'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA': 'Token Program',
  'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJe1bFB': 'Associated Token',
  'ComputeBudget111111111111111111111111111111': 'Compute Budget',
};

export const DEFI_PROGRAMS = new Set([
  'JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDD33WcGuJB',
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
  'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK',
  '9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP',
  'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc',
  'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD',
  'KLend2g3cP87fffoy8q1mQqGKjrL1AyFAzNgk6bFQJn',
  'dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH',
  'TSWAPaqyCSx2KABk68Shruf4rp7CxcAi9UTxtBgS4Zy',
]);

// Well-known high-trust wallet addresses to seed discovery
export const SEED_WALLETS = [
  '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh',
  '4Q6WW2ouZ6V3iNQ8i7TT8CzY7JLhNigzS3DBkQRPgGhe',
  'FWznbcNXWQuHTawe9RxvQ2LdCENssh12dsznf4RiouN5',
  'J2RNWdFBCcx7vAVmFQUNgDsNwqBLsJbxSSfAGLqLY8p',
];
