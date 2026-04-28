import React, { useState, useEffect, useCallback } from 'react';
import {
  Flag, AlertTriangle, ShieldX, ChevronDown, ChevronUp,
  ThumbsUp, ExternalLink, Clock, Users, Info,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '../lib/supabase';

const TYPE_META = {
  rug_pull:      { label: 'Rug Pull',        color: 'text-tc-red',    bg: 'bg-tc-red/10',    border: 'border-tc-red/25' },
  phishing:      { label: 'Phishing',        color: 'text-tc-orange', bg: 'bg-tc-orange/10', border: 'border-tc-orange/25' },
  fake_project:  { label: 'Fake Project',    color: 'text-tc-yellow', bg: 'bg-tc-yellow/10', border: 'border-tc-yellow/25' },
  pump_dump:     { label: 'Pump & Dump',     color: 'text-tc-orange', bg: 'bg-tc-orange/10', border: 'border-tc-orange/25' },
  wash_trading:  { label: 'Wash Trading',    color: 'text-tc-yellow', bg: 'bg-tc-yellow/10', border: 'border-tc-yellow/25' },
  honeypot:      { label: 'Honeypot',        color: 'text-tc-red',    bg: 'bg-tc-red/10',    border: 'border-tc-red/25' },
  impersonation: { label: 'Impersonation',   color: 'text-tc-yellow', bg: 'bg-tc-yellow/10', border: 'border-tc-yellow/25' },
  other:         { label: 'Other',           color: 'text-tc-muted',  bg: 'bg-tc-surface',   border: 'border-tc-border' },
};

function ScamTypeBadge({ type }) {
  const meta = TYPE_META[type] || TYPE_META.other;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wide border ${meta.color} ${meta.bg} ${meta.border}`}>
      {meta.label}
    </span>
  );
}

function ReportCard({ report, onUpvote, upvotedIds }) {
  const hasUpvoted = upvotedIds.has(report.id);
  const ts = report.created_at ? new Date(report.created_at) : null;
  const short = report.reporter_wallet
    ? `${report.reporter_wallet.slice(0, 5)}…${report.reporter_wallet.slice(-4)}`
    : 'Anonymous';

  return (
    <div className="bg-tc-surface border border-tc-border rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <ScamTypeBadge type={report.scam_type} />
        <div className="flex items-center gap-2 flex-shrink-0">
          {ts && (
            <span className="text-[10px] text-tc-muted flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDistanceToNow(ts, { addSuffix: true })}
            </span>
          )}
          <button
            onClick={() => onUpvote(report.id)}
            disabled={hasUpvoted}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all ${
              hasUpvoted
                ? 'bg-tc-accent/15 border-tc-accent/30 text-tc-accent cursor-default'
                : 'bg-tc-surface border-tc-border text-tc-muted hover:border-tc-accent/30 hover:text-tc-accent'
            }`}
          >
            <ThumbsUp className="w-3 h-3" /> {report.upvotes + (hasUpvoted ? 1 : 0)}
          </button>
        </div>
      </div>

      <p className="text-sm text-tc-text leading-relaxed">{report.description}</p>

      <div className="flex items-center justify-between">
        <span className="text-[10px] text-tc-muted flex items-center gap-1">
          <Users className="w-3 h-3" /> Reported by {short}
        </span>
        {report.evidence_url && (
          <a
            href={report.evidence_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[10px] text-tc-cyan hover:text-tc-accent transition-colors"
          >
            <ExternalLink className="w-3 h-3" /> View evidence
          </a>
        )}
      </div>
    </div>
  );
}

export default function ScamReportsPanel({ walletAddress, onReportClick, refreshKey }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [upvotedIds, setUpvotedIds] = useState(() => {
    try {
      const stored = localStorage.getItem('tc_upvoted_reports');
      return new Set(stored ? JSON.parse(stored) : []);
    } catch { return new Set(); }
  });
  const [dbError, setDbError] = useState(false);

  const fetchReports = useCallback(async () => {
    if (!walletAddress) return;
    setLoading(true);
    setDbError(false);
    try {
      const { data, error } = await supabase
        .from('scam_reports')
        .select('*')
        .eq('wallet_address', walletAddress)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        // Table may not exist yet (migration pending)
        console.warn('[ScamReportsPanel]', error.message);
        setDbError(true);
        setReports([]);
      } else {
        setReports(data || []);
      }
    } catch (e) {
      console.error('[ScamReportsPanel] fetch error:', e);
      setDbError(true);
    } finally {
      setLoading(false);
    }
  }, [walletAddress]);

  useEffect(() => { fetchReports(); }, [fetchReports, refreshKey]);

  async function handleUpvote(reportId) {
    if (upvotedIds.has(reportId)) return;
    const next = new Set(upvotedIds);
    next.add(reportId);
    setUpvotedIds(next);
    try {
      localStorage.setItem('tc_upvoted_reports', JSON.stringify([...next]));
    } catch { /* ignore */ }

    // Optimistic update
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, upvotes: r.upvotes + 1 } : r));

    // Persist to DB
    const report = reports.find(r => r.id === reportId);
    if (report) {
      const { error } = await supabase
        .from('scam_reports')
        .update({ upvotes: report.upvotes + 1 })
        .eq('id', reportId);
      if (error) console.warn('[upvote]', error.message);
    }
  }

  if (!walletAddress) return null;

  const totalReports = reports.length;
  const highSeverity = reports.filter(r => ['rug_pull', 'phishing', 'honeypot'].includes(r.scam_type)).length;
  const topTypes = Object.entries(
    reports.reduce((acc, r) => { acc[r.scam_type] = (acc[r.scam_type] || 0) + 1; return acc; }, {})
  ).sort((a, b) => b[1] - a[1]).slice(0, 3);

  const severityLevel = highSeverity > 0 ? 'high' : totalReports > 0 ? 'medium' : 'none';
  const visibleReports = expanded ? reports : reports.slice(0, 2);

  // If DB doesn't exist yet, show minimal UI
  if (dbError) {
    return (
      <div className="bg-tc-card border border-tc-border rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Flag className="w-4 h-4 text-tc-accent" />
          <h3 className="text-sm font-semibold text-tc-text">Community Reports</h3>
        </div>
        <div className="flex items-start gap-2.5 bg-tc-surface border border-tc-border rounded-xl px-4 py-3 mb-4">
          <Info className="w-4 h-4 text-tc-muted flex-shrink-0 mt-0.5" />
          <p className="text-xs text-tc-muted">Community report database is initializing. Reports will be available shortly.</p>
        </div>
        <button
          onClick={onReportClick}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-tc-red/40 text-tc-red text-sm font-semibold hover:bg-tc-red/10 transition-colors"
        >
          <Flag className="w-3.5 h-3.5" /> Report This Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="bg-tc-card border border-tc-border rounded-2xl overflow-hidden">

      {/* Alert banner when reports exist */}
      {totalReports > 0 && (
        <div className={`flex items-center gap-3 px-5 py-3 border-b ${
          severityLevel === 'high'
            ? 'bg-tc-red/10 border-tc-red/30'
            : 'bg-tc-yellow/8 border-tc-yellow/25'
        }`}>
          <ShieldX className={`w-4 h-4 flex-shrink-0 ${severityLevel === 'high' ? 'text-tc-red' : 'text-tc-yellow'}`} />
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-bold ${severityLevel === 'high' ? 'text-tc-red' : 'text-tc-yellow'}`}>
              {severityLevel === 'high'
                ? `⚠ High Risk — ${totalReports} scam report${totalReports !== 1 ? 's' : ''}`
                : `${totalReports} community report${totalReports !== 1 ? 's' : ''} on this wallet`}
            </p>
            {topTypes.length > 0 && (
              <p className="text-[10px] text-tc-muted mt-0.5">
                Top flags: {topTypes.map(([type, count]) => `${TYPE_META[type]?.label ?? type} (${count})`).join(' · ')}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-tc-accent" />
            <h3 className="text-sm font-semibold text-tc-text">Community Reports</h3>
            {totalReports > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-tc-red/15 text-tc-red text-[10px] font-bold">
                {totalReports}
              </span>
            )}
          </div>
          <button
            onClick={onReportClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-tc-red/40 text-tc-red text-xs font-semibold hover:bg-tc-red/10 transition-colors"
          >
            <Flag className="w-3 h-3" /> Report Scam
          </button>
        </div>

        {loading && (
          <div className="space-y-2">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="bg-tc-surface border border-tc-border rounded-xl p-4 animate-pulse">
                <div className="flex gap-2 mb-3">
                  <div className="h-4 w-20 bg-tc-border rounded-lg" />
                  <div className="h-4 w-16 bg-tc-border rounded-lg ml-auto" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 bg-tc-border rounded w-full" />
                  <div className="h-3 bg-tc-border rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && totalReports === 0 && (
          <div className="text-center py-8 space-y-2">
            <div className="w-10 h-10 rounded-full bg-tc-green/15 flex items-center justify-center mx-auto">
              <Flag className="w-5 h-5 text-tc-green" />
            </div>
            <p className="text-sm font-semibold text-tc-text">No reports found</p>
            <p className="text-xs text-tc-muted max-w-xs mx-auto">
              This wallet has zero community scam reports. If you've been victimized by this wallet, be the first to report.
            </p>
          </div>
        )}

        {!loading && totalReports > 0 && (
          <div className="space-y-3">
            {visibleReports.map(report => (
              <ReportCard
                key={report.id}
                report={report}
                onUpvote={handleUpvote}
                upvotedIds={upvotedIds}
              />
            ))}

            {reports.length > 2 && (
              <button
                onClick={() => setExpanded(prev => !prev)}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-tc-border text-xs text-tc-muted hover:text-tc-text hover:border-tc-muted/40 transition-colors"
              >
                {expanded ? (
                  <><ChevronUp className="w-3.5 h-3.5" /> Show less</>
                ) : (
                  <><ChevronDown className="w-3.5 h-3.5" /> Show {reports.length - 2} more report{reports.length - 2 !== 1 ? 's' : ''}</>
                )}
              </button>
            )}
          </div>
        )}

        {/* Info footer */}
        <div className="flex items-start gap-2 bg-tc-surface border border-tc-border/50 rounded-xl px-3.5 py-2.5">
          <AlertTriangle className="w-3 h-3 text-tc-muted flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-tc-muted leading-relaxed">
            Reports are community-submitted and unverified. Use them as one signal among many — not as a definitive judgment.
          </p>
        </div>
      </div>
    </div>
  );
}
