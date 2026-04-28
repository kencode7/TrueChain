import { DEFI_PROGRAMS, KNOWN_PROTOCOLS } from '../config';

const NOW = () => Math.floor(Date.now() / 1000);
const SECONDS_PER_DAY = 86400;

/**
 * Calculate a Trust Score (0-100) and detailed analysis for a wallet.
 * @param {Object} params
 * @param {Array}  params.signatures - Array of signature records from getSignaturesForAddress
 * @param {Array}  params.transactions - Array of parsed transactions (may be subset)
 * @param {number} params.solBalance - SOL balance
 * @param {Array}  params.tokenAccounts - SPL token accounts
 * @returns {Object} analysis result
 */
export function computeTrustScore({ signatures = [], transactions = [], solBalance = 0, tokenAccounts = [] }) {
  const result = {
    score: 0,
    label: 'Unknown',
    copyTradeLabel: 'Unknown',
    copyTradeColor: 'gray',
    breakdown: {},
    metrics: {},
    riskSignals: [],
    activityData: [],
    totalTxns: signatures.length,
    firstSeen: null,
    lastSeen: null,
    walletAgeDays: 0,
    avgTxPerWeek: 0,
    protocolsUsed: [],
    uniquePrograms: 0,
    isBot: false,
    isNew: false,
    isDormant: false,
  };

  if (!signatures.length) {
    result.label = 'No Activity';
    result.copyTradeLabel = 'Avoid';
    result.copyTradeColor = 'red';
    result.riskSignals.push({ type: 'critical', message: 'No on-chain activity found', icon: '⚠️' });
    return result;
  }

  // --- Sort by blockTime descending (newest first) ---
  const sorted = [...signatures].sort((a, b) => (b.blockTime || 0) - (a.blockTime || 0));
  const validTimes = sorted.filter(s => s.blockTime).map(s => s.blockTime);
  const newest = validTimes[0] ?? NOW();
  const oldest = validTimes[validTimes.length - 1] ?? newest;

  result.firstSeen = oldest * 1000;
  result.lastSeen = newest * 1000;
  result.walletAgeDays = Math.floor((newest - oldest) / SECONDS_PER_DAY);
  result.isDormant = (NOW() - newest) > (30 * SECONDS_PER_DAY);

  // --- Score 1: Wallet Age (0-20 pts) ---
  let ageScore = 0;
  const ageDays = (NOW() - oldest) / SECONDS_PER_DAY;
  if (ageDays >= 365) ageScore = 20;
  else if (ageDays >= 180) ageScore = 17;
  else if (ageDays >= 90) ageScore = 13;
  else if (ageDays >= 30) ageScore = 8;
  else if (ageDays >= 7) ageScore = 4;
  else { ageScore = 1; result.isNew = true; }

  // --- Score 2: Transaction Volume & Frequency (0-20 pts) ---
  const totalTxns = signatures.length;
  const weeksActive = Math.max((ageDays / 7), 1);
  const avgPerWeek = totalTxns / weeksActive;
  result.avgTxPerWeek = Math.round(avgPerWeek * 10) / 10;

  let freqScore = 0;
  if (avgPerWeek >= 20 && avgPerWeek <= 100) freqScore = 20;
  else if (avgPerWeek >= 10) freqScore = 18;
  else if (avgPerWeek >= 5) freqScore = 15;
  else if (avgPerWeek >= 2) freqScore = 10;
  else if (avgPerWeek >= 1) freqScore = 6;
  else freqScore = 3;

  // Penalty for extreme frequency (possible bot)
  if (avgPerWeek > 200) {
    freqScore = Math.max(freqScore - 8, 0);
    result.isBot = true;
    result.riskSignals.push({ type: 'warning', message: 'Extremely high transaction frequency — possible bot activity', icon: '🤖' });
  }

  // --- Score 3: Activity Consistency (0-20 pts) ---
  let consistencyScore = 20;
  let maxGapDays = 0;

  if (validTimes.length > 1) {
    for (let i = 0; i < validTimes.length - 1; i++) {
      const gap = (validTimes[i] - validTimes[i + 1]) / SECONDS_PER_DAY;
      if (gap > maxGapDays) maxGapDays = gap;
    }
    if (maxGapDays > 90) consistencyScore = 5;
    else if (maxGapDays > 60) consistencyScore = 8;
    else if (maxGapDays > 30) consistencyScore = 12;
    else if (maxGapDays > 14) consistencyScore = 16;
    else consistencyScore = 20;
  }

  if (result.isDormant) {
    consistencyScore = Math.max(consistencyScore - 6, 0);
    result.riskSignals.push({ type: 'warning', message: 'Wallet has been inactive for 30+ days', icon: '😴' });
  }

  // --- Score 4: Protocol Diversity (0-20 pts) ---
  const programsEncountered = new Set();
  const defiProtocols = new Set();
  const knownProtocolNames = new Set();

  transactions.forEach(tx => {
    if (!tx) return;
    const instructions = tx.transaction?.message?.instructions ?? [];
    instructions.forEach(ix => {
      const prog = ix.programId || ix.program;
      if (prog) {
        programsEncountered.add(prog);
        if (DEFI_PROGRAMS.has(prog)) defiProtocols.add(prog);
        if (KNOWN_PROTOCOLS[prog]) knownProtocolNames.add(KNOWN_PROTOCOLS[prog]);
      }
    });
    // Inner instructions
    const innerIxs = tx.meta?.innerInstructions ?? [];
    innerIxs.forEach(inner => {
      (inner.instructions ?? []).forEach(ix => {
        const prog = ix.programId;
        if (prog) programsEncountered.add(prog);
      });
    });
  });

  // If no tx parsed, estimate protocol score from tx count
  let protocolScore = 0;
  if (transactions.length > 0) {
    const defiCount = defiProtocols.size;
    if (defiCount >= 5) protocolScore = 20;
    else if (defiCount >= 3) protocolScore = 16;
    else if (defiCount >= 2) protocolScore = 12;
    else if (defiCount >= 1) protocolScore = 8;
    else protocolScore = 4;
  } else {
    // Estimate from total transaction count
    if (totalTxns > 500) protocolScore = 15;
    else if (totalTxns > 100) protocolScore = 12;
    else if (totalTxns > 20) protocolScore = 8;
    else protocolScore = 4;
  }

  result.protocolsUsed = [...knownProtocolNames].filter(n => !['System Program', 'Token Program', 'Associated Token', 'Compute Budget'].includes(n));
  result.uniquePrograms = programsEncountered.size;

  // --- Score 5: Risk Assessment (0-20 pts, may apply penalties) ---
  let riskScore = 20;
  const recentTxns = sorted.slice(0, 10);
  const recentErrors = recentTxns.filter(s => s.err !== null).length;
  const errorRate = totalTxns > 0 ? recentErrors / Math.min(recentTxns.length, 10) : 0;

  if (errorRate > 0.5) {
    riskScore -= 8;
    result.riskSignals.push({ type: 'warning', message: `High failure rate: ${Math.round(errorRate * 100)}% of recent transactions failed`, icon: '❌' });
  } else if (errorRate > 0.2) {
    riskScore -= 4;
    result.riskSignals.push({ type: 'info', message: `Moderate failure rate: ${Math.round(errorRate * 100)}% of recent transactions failed`, icon: '⚠️' });
  }

  // Detect inactivity spike (dormant then suddenly active)
  if (result.isDormant) {
    riskScore -= 5;
  }

  // Newly created wallet with many transactions (suspicious burst)
  if (result.isNew && totalTxns > 50) {
    riskScore -= 8;
    result.riskSignals.push({ type: 'critical', message: 'New wallet with abnormally high transaction volume — suspicious burst activity', icon: '🚨' });
  }

  // Token diversity (more tokens = more DeFi engagement)
  if (tokenAccounts.length > 10) {
    riskScore = Math.min(riskScore + 2, 20);
  }

  riskScore = Math.max(riskScore, 0);

  // --- Aggregate ---
  const raw = ageScore + freqScore + consistencyScore + protocolScore + riskScore;
  result.score = Math.min(Math.round(raw), 100);

  result.breakdown = {
    age: ageScore,
    frequency: freqScore,
    consistency: consistencyScore,
    protocols: protocolScore,
    risk: riskScore,
  };

  result.metrics = {
    ageDays: Math.round(ageDays),
    avgPerWeek: result.avgTxPerWeek,
    maxGapDays: Math.round(maxGapDays),
    totalTxns,
    errorRate: Math.round(errorRate * 100),
    tokenCount: tokenAccounts.length,
    solBalance: Math.round(solBalance * 1000) / 1000,
  };

  // --- Labels ---
  if (result.score >= 75) {
    result.label = 'High Trust';
    result.copyTradeLabel = 'Safe to Follow';
    result.copyTradeColor = 'green';
  } else if (result.score >= 50) {
    result.label = 'Moderate Trust';
    result.copyTradeLabel = 'Moderate Risk';
    result.copyTradeColor = 'yellow';
  } else if (result.score >= 30) {
    result.label = 'Low Trust';
    result.copyTradeLabel = 'Use Caution';
    result.copyTradeColor = 'orange';
  } else {
    result.label = 'High Risk';
    result.copyTradeLabel = 'Avoid';
    result.copyTradeColor = 'red';
  }

  // Additional risk signals
  if (solBalance < 0.01) {
    result.riskSignals.push({ type: 'info', message: 'Very low SOL balance — wallet may be inactive', icon: '💸' });
  }
  if (result.isNew) {
    result.riskSignals.push({ type: 'warning', message: 'Wallet is less than 7 days old', icon: '🆕' });
  }

  // --- Activity trend data (weekly buckets) ---
  result.activityData = buildWeeklyActivity(validTimes, 12);

  return result;
}

function buildWeeklyActivity(timestamps, weeks = 12) {
  const now = NOW();
  const buckets = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const end = now - i * 7 * SECONDS_PER_DAY;
    const start = end - 7 * SECONDS_PER_DAY;
    const count = timestamps.filter(t => t >= start && t < end).length;
    const weekLabel = new Date(end * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    buckets.push({ week: weekLabel, txns: count });
  }

  return buckets;
}

export function getScoreColor(score) {
  if (score >= 75) return '#10B981';
  if (score >= 50) return '#F59E0B';
  if (score >= 30) return '#F97316';
  return '#EF4444';
}

export function getCopyTradeColor(label) {
  switch (label) {
    case 'Safe to Follow': return { bg: 'bg-tc-green/10', border: 'border-tc-green/30', text: 'text-tc-green', dot: 'bg-tc-green' };
    case 'Moderate Risk': return { bg: 'bg-tc-yellow/10', border: 'border-tc-yellow/30', text: 'text-tc-yellow', dot: 'bg-tc-yellow' };
    case 'Use Caution': return { bg: 'bg-tc-orange/10', border: 'border-tc-orange/30', text: 'text-tc-orange', dot: 'bg-tc-orange' };
    default: return { bg: 'bg-tc-red/10', border: 'border-tc-red/30', text: 'text-tc-red', dot: 'bg-tc-red' };
  }
}
