import React from 'react';
import { ExternalLink, Copy, CheckCircle, TrendingUp, Clock, Zap } from 'lucide-react';
import { useState } from 'react';
import { getScoreColor, getCopyTradeColor } from '../utils/trustScore';
import TrustScoreRing from './TrustScoreRing';

function useClipboard(text, ms = 1500) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), ms);
    });
  };
  return [copied, copy];
}

function formatAddr(addr) {
  if (!addr) return '';
  return `${addr.slice(0, 6)}...${addr.slice(-5)}`;
}

function MetricPill({ icon: Icon, label, value, color = 'text-tc-text-dim' }) {
  return (
    <div className="flex items-center gap-1.5 bg-tc-surface rounded-lg px-2.5 py-1.5 border border-tc-border">
      <Icon className={`w-3.5 h-3.5 ${color}`} />
      <div>
        <p className="text-[10px] text-tc-muted">{label}</p>
        <p className={`text-xs font-semibold ${color}`}>{value}</p>
      </div>
    </div>
  );
}

export default function WalletCard({ analysis, onClick, compact = false }) {
  if (!analysis) return null;

  const { address, score, copyTradeLabel, metrics = {}, protocolsUsed = [], solBalance } = analysis;
  const [copied, copy] = useClipboard(address ?? '');
  const copyColors = getCopyTradeColor(copyTradeLabel);
  const scoreColor = getScoreColor(score);

  return (
    <div
      className="bg-tc-card border border-tc-border rounded-2xl p-4 bg-card-hover cursor-pointer group"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: `${scoreColor}22`, border: `1px solid ${scoreColor}44` }}>
            <span className="text-xs font-bold" style={{ color: scoreColor }}>{score}</span>
          </div>
          <div>
            <p className="text-sm font-mono font-medium text-tc-text">{formatAddr(address)}</p>
            <p className="text-xs text-tc-muted">{metrics.ageDays ?? 0}d old wallet</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-tc-border transition-colors"
            onClick={e => { e.stopPropagation(); copy(); }}
          >
            {copied ? <CheckCircle className="w-3.5 h-3.5 text-tc-green" /> : <Copy className="w-3.5 h-3.5 text-tc-muted" />}
          </button>
          <a
            href={`https://solscan.io/account/${address}`}
            target="_blank" rel="noopener noreferrer"
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-tc-border transition-colors"
            onClick={e => e.stopPropagation()}
          >
            <ExternalLink className="w-3.5 h-3.5 text-tc-muted" />
          </a>
        </div>
      </div>

      {/* Copy Trade Label */}
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold mb-3 ${copyColors.bg} ${copyColors.border} ${copyColors.text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${copyColors.dot}`} />
        {copyTradeLabel}
      </div>

      {/* Metrics */}
      {!compact && (
        <div className="grid grid-cols-3 gap-1.5 mb-3">
          <MetricPill icon={Clock} label="Age" value={`${metrics.ageDays ?? 0}d`} />
          <MetricPill icon={Zap} label="Tx/wk" value={metrics.avgPerWeek ?? '–'} color="text-tc-accent" />
          <MetricPill icon={TrendingUp} label="Total" value={(metrics.totalTxns ?? 0).toLocaleString()} />
        </div>
      )}

      {/* Protocols */}
      {protocolsUsed.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {protocolsUsed.slice(0, 3).map(p => (
            <span key={p} className="text-[10px] bg-tc-surface border border-tc-border text-tc-text-dim px-2 py-0.5 rounded-md">
              {p}
            </span>
          ))}
          {protocolsUsed.length > 3 && (
            <span className="text-[10px] text-tc-muted">+{protocolsUsed.length - 3}</span>
          )}
        </div>
      )}
    </div>
  );
}
