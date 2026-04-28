import React, { useState } from 'react';
import { X, AlertTriangle, Flag, CheckCircle, ExternalLink, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';

const SCAM_TYPES = [
  { value: 'rug_pull',       label: 'Rug Pull',         desc: 'Devs abandoned project and took funds' },
  { value: 'phishing',       label: 'Phishing',         desc: 'Fake site or drainer wallet attack' },
  { value: 'fake_project',   label: 'Fake Project',     desc: 'Impersonating a legitimate project' },
  { value: 'pump_dump',      label: 'Pump & Dump',      desc: 'Coordinated price manipulation' },
  { value: 'wash_trading',   label: 'Wash Trading',     desc: 'Artificial volume inflation' },
  { value: 'honeypot',       label: 'Honeypot',         desc: 'Token that cannot be sold after buy' },
  { value: 'impersonation',  label: 'Impersonation',    desc: 'Pretending to be a known wallet or influencer' },
  { value: 'other',          label: 'Other',            desc: 'Other scam or suspicious activity' },
];

export default function ScamReportModal({ walletAddress, onClose, onSuccess }) {
  const [step, setStep] = useState('form'); // form | success
  const [scamType, setScamType] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [reporterWallet, setReporterWallet] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const short = walletAddress
    ? `${walletAddress.slice(0, 6)}…${walletAddress.slice(-4)}`
    : '';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!scamType) { setError('Please select a scam type.'); return; }
    if (description.trim().length < 20) {
      setError('Description must be at least 20 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: dbErr } = await supabase.from('scam_reports').insert({
        wallet_address: walletAddress,
        scam_type: scamType,
        description: description.trim(),
        evidence_url: evidenceUrl.trim() || null,
        reporter_wallet: reporterWallet.trim() || null,
      });

      if (dbErr) throw dbErr;

      setStep('success');
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('[ScamReport] insert error:', err);
      setError('Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-lg bg-tc-card border border-tc-border rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-tc-border bg-tc-surface">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-tc-red/15 flex items-center justify-center">
              <Flag className="w-4 h-4 text-tc-red" />
            </div>
            <div>
              <p className="text-sm font-bold text-tc-text">Report Scam Wallet</p>
              <p className="text-[11px] text-tc-muted font-mono">{short}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-tc-muted hover:text-tc-text hover:bg-tc-border transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'success' ? (
          /* Success screen */
          <div className="px-6 py-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-tc-green/15 flex items-center justify-center mx-auto">
              <CheckCircle className="w-7 h-7 text-tc-green" />
            </div>
            <div>
              <p className="text-base font-bold text-tc-text mb-1">Report Submitted</p>
              <p className="text-sm text-tc-muted max-w-xs mx-auto">
                Thank you for helping protect the community. Your report has been recorded and will be visible to other users.
              </p>
            </div>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-xl bg-tc-accent text-black text-sm font-bold hover:bg-tc-accent-dim transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

            {/* Warning notice */}
            <div className="flex items-start gap-2.5 bg-tc-red/8 border border-tc-red/25 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-tc-red flex-shrink-0 mt-0.5" />
              <p className="text-xs text-tc-text-dim leading-relaxed">
                False reports harm innocent users. Only submit if you have direct evidence of malicious activity by this wallet.
              </p>
            </div>

            {/* Scam type */}
            <div>
              <label className="block text-xs font-semibold text-tc-text mb-2 uppercase tracking-wide">
                Scam Type <span className="text-tc-red">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SCAM_TYPES.map(t => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setScamType(t.value)}
                    className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-all ${
                      scamType === t.value
                        ? 'border-tc-red/60 bg-tc-red/10 text-tc-text'
                        : 'border-tc-border bg-tc-surface text-tc-muted hover:border-tc-red/30 hover:text-tc-text'
                    }`}
                  >
                    <p className="font-semibold mb-0.5">{t.label}</p>
                    <p className="text-[10px] opacity-70 leading-tight">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-tc-text mb-2 uppercase tracking-wide">
                Description <span className="text-tc-red">*</span>
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe exactly what happened. Include transaction details, dates, amounts lost, and how this wallet was involved in the scam."
                rows={4}
                className="w-full bg-tc-surface border border-tc-border rounded-xl px-3.5 py-3 text-sm text-tc-text placeholder-tc-muted resize-none focus:outline-none focus:border-tc-accent/50 focus:ring-1 focus:ring-tc-accent/20 transition-colors"
              />
              <p className="text-[10px] text-tc-muted mt-1 text-right">{description.length}/500 chars (min 20)</p>
            </div>

            {/* Evidence URL */}
            <div>
              <label className="block text-xs font-semibold text-tc-text mb-2 uppercase tracking-wide">
                Evidence Link <span className="text-tc-muted font-normal">(optional)</span>
              </label>
              <div className="relative">
                <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-tc-muted" />
                <input
                  type="url"
                  value={evidenceUrl}
                  onChange={e => setEvidenceUrl(e.target.value)}
                  placeholder="https://solscan.io/tx/... or Twitter post, etc."
                  className="w-full pl-9 pr-4 py-2.5 bg-tc-surface border border-tc-border rounded-xl text-sm text-tc-text placeholder-tc-muted focus:outline-none focus:border-tc-accent/50 focus:ring-1 focus:ring-tc-accent/20 transition-colors"
                />
              </div>
            </div>

            {/* Reporter wallet */}
            <div>
              <label className="block text-xs font-semibold text-tc-text mb-2 uppercase tracking-wide">
                Your Wallet <span className="text-tc-muted font-normal">(optional, for follow-up)</span>
              </label>
              <input
                type="text"
                value={reporterWallet}
                onChange={e => setReporterWallet(e.target.value)}
                placeholder="Your Solana wallet address"
                className="w-full px-3.5 py-2.5 bg-tc-surface border border-tc-border rounded-xl text-sm font-mono text-tc-text placeholder-tc-muted focus:outline-none focus:border-tc-accent/50 focus:ring-1 focus:ring-tc-accent/20 transition-colors"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 bg-tc-red/10 border border-tc-red/30 rounded-xl px-3.5 py-2.5">
                <AlertTriangle className="w-3.5 h-3.5 text-tc-red flex-shrink-0" />
                <p className="text-xs text-tc-red">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-tc-border text-sm text-tc-muted hover:text-tc-text hover:border-tc-muted/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl bg-tc-red text-white text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <><Loader className="w-4 h-4 animate-spin" /> Submitting…</>
                ) : (
                  <><Flag className="w-3.5 h-3.5" /> Submit Report</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
