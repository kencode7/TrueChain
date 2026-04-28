import React, { useState, useEffect, useRef } from 'react';
import { Bell, Activity, ArrowUpRight, ArrowDownLeft, Zap, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const ALERT_TYPES = [
  { icon: ArrowUpRight, color: 'text-tc-green', bg: 'bg-tc-green/10', type: 'Large Buy' },
  { icon: ArrowDownLeft, color: 'text-tc-red', bg: 'bg-tc-red/10', type: 'Large Sell' },
  { icon: Zap, color: 'text-tc-yellow', bg: 'bg-tc-yellow/10', type: 'Flash Swap' },
  { icon: TrendingUp, color: 'text-tc-accent', bg: 'bg-tc-accent/10', type: 'New Position' },
  { icon: Activity, color: 'text-tc-cyan', bg: 'bg-tc-cyan/10', type: 'DeFi Activity' },
];

const MOCK_TOKENS = ['SOL', 'USDC', 'RAY', 'JUP', 'BONK', 'WIF', 'JTO', 'ORCA'];
const MOCK_PROTOCOLS = ['Jupiter', 'Raydium', 'Orca', 'Kamino', 'Drift', 'Meteora'];

function seedRng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xFFFFFFFF;
    return (s >>> 0) / 0x100000000;
  };
}

function generateAlert(index, seed) {
  const rng = seedRng(seed + index * 997);
  const typeConfig = ALERT_TYPES[Math.floor(rng() * ALERT_TYPES.length)];
  const token1 = MOCK_TOKENS[Math.floor(rng() * MOCK_TOKENS.length)];
  const token2 = MOCK_TOKENS[Math.floor(rng() * MOCK_TOKENS.length)];
  const protocol = MOCK_PROTOCOLS[Math.floor(rng() * MOCK_PROTOCOLS.length)];
  const amount = (500 + Math.floor(rng() * 9500)).toLocaleString();
  const addr = `${['9WzD', 'DfXy', 'FWzn', '4Q6W', 'J2RN'][Math.floor(rng() * 5)]}...${['XjhW', 'Bz8K', 'riou', 'GHe2', 'pB89'][Math.floor(rng() * 5)]}`;

  return {
    id: `${index}-${seed}`,
    type: typeConfig.type,
    icon: typeConfig.icon,
    color: typeConfig.color,
    bg: typeConfig.bg,
    message: typeConfig.type === 'Large Buy' || typeConfig.type === 'Large Sell'
      ? `${addr} swapped $${amount} ${token1} → ${token2} via ${protocol}`
      : typeConfig.type === 'Flash Swap'
        ? `${addr} executed flash swap: ${token1}/${token2} on ${protocol}`
        : typeConfig.type === 'New Position'
          ? `${addr} opened ${token1} position on ${protocol}`
          : `${addr} interacted with ${protocol}`,
    ts: Date.now() - Math.floor(rng() * 120_000),
    value: `$${amount}`,
  };
}

export default function AlertFeed({ trackedAddress = null }) {
  const [alerts, setAlerts] = useState([]);
  const [paused, setPaused] = useState(false);
  const seedRef = useRef(Date.now());
  const countRef = useRef(0);

  useEffect(() => {
    // Initial alerts
    const initial = Array.from({ length: 8 }, (_, i) => generateAlert(i, seedRef.current));
    setAlerts(initial);
    countRef.current = 8;

    const interval = setInterval(() => {
      if (paused) return;
      const newAlert = generateAlert(countRef.current++, seedRef.current + countRef.current * 37);
      newAlert.ts = Date.now();
      setAlerts(prev => [newAlert, ...prev].slice(0, 20));
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Special alert when trackedAddress has a recent tx
  useEffect(() => {
    if (!trackedAddress) return;
    // Simulate tracked wallet alert
    const fakeAlert = {
      id: `tracked-${Date.now()}`,
      type: 'DeFi Activity',
      icon: Activity,
      color: 'text-tc-accent',
      bg: 'bg-tc-accent/10',
      message: `Tracked wallet ${trackedAddress.slice(0, 6)}...${trackedAddress.slice(-4)} just transacted`,
      ts: Date.now(),
      value: 'Live',
      isTracked: true,
    };
    setAlerts(prev => [fakeAlert, ...prev].slice(0, 20));
  }, [trackedAddress]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-tc-green live-dot" />
          <span className="text-xs font-medium text-tc-text-dim uppercase tracking-wider">Live Feed</span>
        </div>
        <button
          onClick={() => setPaused(p => !p)}
          className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
            paused
              ? 'border-tc-yellow/40 text-tc-yellow bg-tc-yellow/10'
              : 'border-tc-border text-tc-muted hover:border-tc-accent/40 hover:text-tc-accent'
          }`}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        {alerts.map((alert) => {
          const IconComp = alert.icon;
          return (
            <div
              key={alert.id}
              className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-all ${
                alert.isTracked
                  ? 'border-tc-accent/40 bg-tc-accent/5 glow-accent'
                  : 'border-tc-border/50 bg-tc-surface/50 hover:border-tc-border'
              } animate-slide-up`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${alert.bg}`}>
                <IconComp className={`w-3.5 h-3.5 ${alert.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-tc-text leading-snug">{alert.message}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-xs font-medium ${alert.color}`}>{alert.type}</span>
                  <span className="text-xs text-tc-muted">{formatDistanceToNow(alert.ts, { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
