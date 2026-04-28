import React, { useState } from 'react';
import {
  RefreshCw, ExternalLink, Copy, CheckCircle, Clock, Zap, Shield,
  TrendingUp, Activity, Coins, BarChart2, AlertTriangle, Flag,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import TrustScoreRing from './TrustScoreRing';
import { ActivityAreaChart, ActivityBarChart, ScoreBreakdownChart } from './ActivityChart';
import { RiskSignalList } from './RiskSignalBadge';
import { SkeletonDashboard } from './LoadingSkeleton';
import { getScoreColor, getCopyTradeColor } from '../utils/trustScore';
import ScamReportModal from './ScamReportModal';
import ScamReportsPanel from './ScamReportsPanel';

function StatCard({ label, value, sub, icon: Icon, color = 'text-tc-accent', className = '' }) {
  return (
    <div className={`bg-tc-card border border-tc-border rounded-2xl p-4 ${className}`}>
      <div className="flex items-start justify-between mb-2">
        <span className="text-xs text-tc-muted uppercase tracking-wider">{label}</span>
        {Icon && (
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center bg-opacity-10`}
            style={{ background: `${color}22` }}>
            <Icon className="w-3.5 h-3.5" style={{ color }} />
          </div>
        )}
      </div>
      <p className="text-xl font-bold text-tc-text">{value}</p>
      {sub && <p className="text-xs text-tc-muted mt-0.5">{sub}</p>}
    </div>
  );
}

function SectionHeader({ title, icon: Icon, extra }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-tc-accent" />}
        <h3 className="text-sm font-semibold text-tc-text">{title}</h3>
      </div>
      {extra}
    </div>
  );
}

function TxRow({ sig }) {
  const status = sig.err ? 'error' : 'success';
  const ts = sig.blockTime ? new Date(sig.blockTime * 1000) : null;
  return (
    <div className="flex items-center justify-between py-2 border-b border-tc-border/50 last:border-0 hover:bg-tc-surface/50 px-1 rounded transition-colors">
      <div className="flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${status === 'success' ? 'bg-tc-green' : 'bg-tc-red'}`} />
        <span className="text-xs font-mono text-tc-text-dim">
          {sig.signature?.slice(0, 16)}...{sig.signature?.slice(-6)}
        </span>
      </div>
      <div className="flex items-center gap-3">
        {ts && <span className="text-xs text-tc-muted">{formatDistanceToNow(ts, { addSuffix: true })}</span>}
        <a
          href={`https://solscan.io/tx/${sig.signature}`}
          target="_blank" rel="noopener noreferrer"
          className="text-tc-accent hover:text-tc-cyan transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

export default function WalletDashboard({ analysis, loading, error, onRefresh }) {
  const [copied, setCopied] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportRefreshKey, setReportRefreshKey] = useState(0);

  const copyAddress = () => {
    navigator.clipboard.writeText(analysis?.address ?? '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleReportSuccess = () => {
    setReportRefreshKey(k => k + 1);
  };

  if (loading && !analysis) return <SkeletonDashboard />;
  if (error) {
    return (
      <div className="bg-tc-card border border-tc-red/30 rounded-2xl p-6 text-center">
        <AlertTriangle className="w-10 h-10 text-tc-red mx-auto mb-3" />
        <p className="text-tc-text font-semibold mb-1">Analysis Failed</p>
        <p className="text-sm text-tc-muted">{error}</p>
        {onRefresh && (
          <button onClick={onRefresh} className="mt-4 px-4 py-2 bg-tc-accent hover:bg-tc-accent-dim text-black rounded-xl text-sm font-medium transition-colors">
            Retry
          </button>
        )}
      </div>
    );
  }
  if (!analysis) return null;

  const {
    address, score, copyTradeLabel, copyTradeColor,
    breakdown, metrics, riskSignals, activityData,
    firstSeen, lastSeen, protocolsUsed, solBalance,
    totalTxns, signatures, isBot, isDormant,
  } = analysis;

  const copyColors = getCopyTradeColor(copyTradeLabel);
  const scoreColor = getScoreColor(score);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* ---- Hero Row ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trust Score Card */}
        <div className="bg-tc-card border border-tc-border rounded-2xl p-5 flex items-center gap-5">
          <TrustScoreRing score={score} size={140} animate />
          <div>
            <p className="text-xs text-tc-muted uppercase tracking-wider mb-1">Trust Score</p>
            <p className="text-lg font-bold text-tc-text">{analysis.label}</p>
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold mt-2 ${copyColors.bg} ${copyColors.border} ${copyColors.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${copyColors.dot}`} />
              {copyTradeLabel}
            </div>
            {(isBot || isDormant) && (
              <div className="flex flex-wrap gap-1 mt-2">
                {isBot && <span className="text-[10px] bg-tc-orange/10 border border-tc-orange/30 text-tc-orange px-2 py-0.5 rounded-md">Bot-like</span>}
                {isDormant && <span className="text-[10px] bg-tc-yellow/10 border border-tc-yellow/30 text-tc-yellow px-2 py-0.5 rounded-md">Dormant</span>}
              </div>
            )}
          </div>
        </div>

        {/* Wallet Info */}
        <div className="lg:col-span-2 bg-tc-card border border-tc-border rounded-2xl p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-tc-muted mb-1">Wallet Address</p>
              <div className="flex items-center gap-2">
                <p className="font-mono text-sm text-tc-text">{address?.slice(0, 20)}...{address?.slice(-8)}</p>
                <button onClick={copyAddress} className="text-tc-muted hover:text-tc-accent transition-colors">
                  {copied ? <CheckCircle className="w-4 h-4 text-tc-green" /> : <Copy className="w-4 h-4" />}
                </button>
                <a href={`https://solscan.io/account/${address}`} target="_blank" rel="noopener noreferrer"
                  className="text-tc-muted hover:text-tc-accent transition-colors">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {loading && <RefreshCw className="w-4 h-4 text-tc-accent animate-spin" />}
              <button onClick={onRefresh} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-tc-border text-xs text-tc-muted hover:border-tc-accent/40 hover:text-tc-accent transition-colors">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-tc-surface rounded-xl p-3 border border-tc-border">
              <p className="text-xs text-tc-muted mb-1">SOL Balance</p>
              <p className="text-base font-bold text-tc-text">{(solBalance ?? 0).toFixed(3)}</p>
              <p className="text-xs text-tc-muted">SOL</p>
            </div>
            <div className="bg-tc-surface rounded-xl p-3 border border-tc-border">
              <p className="text-xs text-tc-muted mb-1">Total Txns</p>
              <p className="text-base font-bold text-tc-accent">{(totalTxns ?? 0).toLocaleString()}+</p>
              <p className="text-xs text-tc-muted">scanned</p>
            </div>
            <div className="bg-tc-surface rounded-xl p-3 border border-tc-border">
              <p className="text-xs text-tc-muted mb-1">First Seen</p>
              <p className="text-base font-bold text-tc-text">{firstSeen ? format(new Date(firstSeen), 'MMM d, yy') : '–'}</p>
              <p className="text-xs text-tc-muted">{metrics?.ageDays ?? 0} days ago</p>
            </div>
            <div className="bg-tc-surface rounded-xl p-3 border border-tc-border">
              <p className="text-xs text-tc-muted mb-1">Avg Tx/wk</p>
              <p className="text-base font-bold text-tc-cyan">{metrics?.avgPerWeek ?? 0}</p>
              <p className="text-xs text-tc-muted">transactions</p>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Middle Row ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Score Breakdown */}
        <div className="bg-tc-card border border-tc-border rounded-2xl p-5">
          <SectionHeader title="Score Breakdown" icon={BarChart2} />
          <ScoreBreakdownChart breakdown={breakdown} />
        </div>

        {/* Activity Chart */}
        <div className="lg:col-span-2 bg-tc-card border border-tc-border rounded-2xl p-5">
          <SectionHeader
            title="Activity Trend (12 weeks)"
            icon={Activity}
            extra={<span className="text-xs text-tc-muted">{metrics?.avgPerWeek} avg/wk</span>}
          />
          <ActivityAreaChart data={activityData ?? []} />
        </div>
      </div>

      {/* ---- Bottom Row ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Risk Signals */}
        <div className="bg-tc-card border border-tc-border rounded-2xl p-5">
          <SectionHeader title="Risk Signals" icon={Shield}
            extra={
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${
                riskSignals?.length === 0 ? 'bg-tc-green/10 text-tc-green' :
                riskSignals?.some(s => s.type === 'critical') ? 'bg-tc-red/10 text-tc-red' : 'bg-tc-yellow/10 text-tc-yellow'
              }`}>
                {riskSignals?.length ?? 0} signals
              </span>
            }
          />
          <RiskSignalList signals={riskSignals ?? []} />

          {/* DeFi Protocols */}
          {protocolsUsed?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-tc-muted mb-2">Protocols Used</p>
              <div className="flex flex-wrap gap-1.5">
                {protocolsUsed.map(p => (
                  <span key={p} className="text-xs bg-tc-surface border border-tc-border text-tc-text-dim px-2.5 py-1 rounded-lg">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-tc-card border border-tc-border rounded-2xl p-5">
          <SectionHeader
            title="Recent Transactions"
            icon={Clock}
            extra={
              <span className="text-xs text-tc-muted">
                {metrics?.errorRate ?? 0}% failure rate
              </span>
            }
          />
          <div className="max-h-64 overflow-y-auto">
            {(signatures ?? []).slice(0, 15).map(sig => (
              <TxRow key={sig.signature} sig={sig} />
            ))}
            {(!signatures || signatures.length === 0) && (
              <p className="text-sm text-tc-muted text-center py-8">No transactions found</p>
            )}
          </div>
          {signatures?.length > 0 && (
            <a
              href={`https://solscan.io/account/${address}#transactions`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 mt-3 text-xs text-tc-accent hover:text-tc-cyan transition-colors"
            >
              View all on Solscan <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {/* Copy Trade Safety Summary */}
      <div className={`rounded-2xl border p-5 ${copyColors.bg} ${copyColors.border}`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
            copyTradeColor === 'green' ? 'bg-tc-green/20' :
            copyTradeColor === 'yellow' ? 'bg-tc-yellow/20' :
            copyTradeColor === 'orange' ? 'bg-tc-orange/20' : 'bg-tc-red/20'
          }`}>
            <Shield className={`w-6 h-6 ${copyColors.text}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <p className={`text-base font-bold ${copyColors.text}`}>Copy Trade Verdict: {copyTradeLabel}</p>
            </div>
            <p className="text-sm text-tc-text-dim leading-relaxed">
              {copyTradeColor === 'green' && `This wallet has a strong on-chain history with ${metrics?.ageDays ?? 0} days of activity, consistent DeFi engagement, and low risk signals. Suitable for copy trading with normal position sizing.`}
              {copyTradeColor === 'yellow' && `This wallet shows moderate on-chain activity. Some inconsistencies in patterns detected. Consider smaller position sizes and monitor closely before copy trading.`}
              {copyTradeColor === 'orange' && `This wallet has limited history or inconsistent patterns. Exercise caution with copy trading. Use minimal position sizes and set tight stop losses.`}
              {copyTradeColor === 'red' && `This wallet exhibits high-risk patterns — new, inactive, or bot-like behavior. Not recommended for copy trading. Analyze further before taking any action.`}
            </p>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-tc-muted">Trust Score</span>
                <span className={`text-sm font-bold ${copyColors.text}`}>{score}/100</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-tc-muted">Risk Signals</span>
                <span className="text-sm font-bold text-tc-text">{riskSignals?.length ?? 0}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-tc-muted">Wallet Age</span>
                <span className="text-sm font-bold text-tc-text">{metrics?.ageDays ?? 0}d</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Community Scam Reports ---- */}
      <ScamReportsPanel
        walletAddress={address}
        onReportClick={() => setShowReportModal(true)}
        refreshKey={reportRefreshKey}
      />

      {/* Scam Report Modal */}
      {showReportModal && (
        <ScamReportModal
          walletAddress={address}
          onClose={() => setShowReportModal(false)}
          onSuccess={handleReportSuccess}
        />
      )}
    </div>
  );
}
