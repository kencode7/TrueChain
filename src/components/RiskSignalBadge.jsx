import React from 'react';
import { AlertTriangle, Info, XCircle, CheckCircle } from 'lucide-react';

const TYPE_CONFIG = {
  critical: { icon: XCircle, color: 'text-tc-red', bg: 'bg-tc-red/10 border-tc-red/20' },
  warning: { icon: AlertTriangle, color: 'text-tc-yellow', bg: 'bg-tc-yellow/10 border-tc-yellow/20' },
  info: { icon: Info, color: 'text-tc-cyan', bg: 'bg-tc-cyan/10 border-tc-cyan/20' },
  positive: { icon: CheckCircle, color: 'text-tc-green', bg: 'bg-tc-green/10 border-tc-green/20' },
};

export default function RiskSignalBadge({ signal }) {
  const config = TYPE_CONFIG[signal.type] ?? TYPE_CONFIG.info;
  const IconComponent = config.icon;

  return (
    <div className={`flex items-start gap-2.5 p-3 rounded-xl border ${config.bg} transition-all`}>
      <IconComponent className={`w-4 h-4 mt-0.5 flex-shrink-0 ${config.color}`} />
      <span className="text-xs text-tc-text leading-relaxed">{signal.message}</span>
    </div>
  );
}

export function RiskSignalList({ signals = [] }) {
  if (!signals.length) {
    return (
      <div className="flex items-center gap-2.5 p-3 rounded-xl border bg-tc-green/10 border-tc-green/20">
        <CheckCircle className="w-4 h-4 text-tc-green flex-shrink-0" />
        <span className="text-xs text-tc-text">No risk signals detected</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {signals.map((s, i) => <RiskSignalBadge key={i} signal={s} />)}
    </div>
  );
}
