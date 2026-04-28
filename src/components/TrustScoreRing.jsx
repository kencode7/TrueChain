import React, { useEffect, useState } from 'react';
import { getScoreColor } from '../utils/trustScore';

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function TrustScoreRing({ score = 0, size = 160, animate = true }) {
  const [displayScore, setDisplayScore] = useState(animate ? 0 : score);
  const color = getScoreColor(score);

  useEffect(() => {
    if (!animate) { setDisplayScore(score); return; }
    setDisplayScore(0);
    let frame;
    const start = performance.now();
    const duration = 1400;
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    function tick(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      setDisplayScore(Math.round(easeOut(elapsed) * score));
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score, animate]);

  const offset = CIRCUMFERENCE - (displayScore / 100) * CIRCUMFERENCE;
  const label = score >= 75 ? 'High Trust' : score >= 50 ? 'Moderate' : score >= 30 ? 'Low Trust' : 'High Risk';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 136 136" className="-rotate-90">
        {/* Track */}
        <circle cx="68" cy="68" r={RADIUS} fill="none" strokeWidth="10" style={{ stroke: 'rgb(var(--tc-border))' }} />
        {/* Progress */}
        <circle
          cx="68" cy="68" r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.05s linear', filter: `drop-shadow(0 0 8px ${color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-tc-text tabular-nums" style={{ color }}>{displayScore}</span>
        <span className="text-xs font-medium text-tc-text-dim mt-0.5">{label}</span>
      </div>
    </div>
  );
}
