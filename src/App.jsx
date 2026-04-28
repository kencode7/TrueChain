import React, { useState, useCallback } from 'react';
import {
  Shield, Activity, Radar, BookOpen, TrendingUp,
} from 'lucide-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';
import WalletSearch from './components/WalletSearch';
import WalletDashboard from './components/WalletDashboard';
import WalletCard from './components/WalletCard';
import AlertFeed from './components/AlertFeed';
import { useWalletAnalysis } from './hooks/useWalletAnalysis';
import { useWalletDiscovery } from './hooks/useWalletDiscovery';

// ---- NAV TABS ----
const TABS = [
  { id: 'analyze', label: 'Analyze', icon: Radar },
  { id: 'discover', label: 'Discover', icon: TrendingUp },
  { id: 'alerts', label: 'Live Feed', icon: Activity },
];

// ---- HEADER ----
function Header({ activeTab, onTabChange }) {
  return (
    <header className="sticky top-0 z-40 bg-tc-bg/90 backdrop-blur-xl border-b border-tc-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-tc-accent flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4" style={{ color: '#09090b' }} />
            </div>
            <div>
              <span className="text-base font-bold text-gradient-accent">Truechain</span>
              <p className="text-[10px] text-tc-muted -mt-0.5 hidden sm:block">Wallet Intelligence</p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center gap-1">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-tc-accent/15 text-tc-accent border border-tc-accent/30'
                      : 'text-tc-muted hover:text-tc-text hover:bg-tc-surface'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Wallet button */}
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
}

// ---- ANALYZE TAB ----
function AnalyzeTab() {
  const [inputAddr, setInputAddr] = useState('');
  const [searchAddr, setSearchAddr] = useState('');
  const { publicKey } = useWallet();
  const { loading, error, analysis, refresh } = useWalletAnalysis(searchAddr || null);

  const handleSearch = useCallback(() => {
    if (inputAddr.trim()) setSearchAddr(inputAddr.trim());
  }, [inputAddr]);

  const analyzeMyWallet = () => {
    if (publicKey) {
      const addr = publicKey.toBase58();
      setInputAddr(addr);
      setSearchAddr(addr);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search box */}
      <div className="bg-tc-card border border-tc-border rounded-2xl p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-tc-text">Wallet Intelligence</h2>
            <p className="text-sm text-tc-muted">Analyze any Solana wallet for copy trading safety</p>
          </div>
          {publicKey && (
            <button
              onClick={analyzeMyWallet}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-tc-accent/10 border border-tc-accent/30 text-tc-accent text-xs font-medium hover:bg-tc-accent/20 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" /> My Wallet
            </button>
          )}
        </div>
        <WalletSearch
          value={inputAddr}
          onChange={setInputAddr}
          onSearch={handleSearch}
          loading={loading}
        />
      </div>

      {/* Results */}
      {searchAddr && (
        <WalletDashboard
          analysis={analysis}
          loading={loading}
          error={error}
          onRefresh={refresh}
        />
      )}

      {/* Empty state */}
      {!searchAddr && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-tc-accent/10 border border-tc-accent/20 flex items-center justify-center mx-auto mb-4">
            <Radar className="w-8 h-8 text-tc-accent" />
          </div>
          <h3 className="text-lg font-semibold text-tc-text mb-2">Start Analyzing</h3>
          <p className="text-sm text-tc-muted max-w-md mx-auto">
            Enter any Solana wallet address above to get a real-time trust score, risk analysis, and copy trading safety assessment.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto mt-8">
            {[
              { icon: Shield, label: 'Trust Score', desc: '0-100 composite score based on on-chain behavior' },
              { icon: Activity, label: 'Activity Analysis', desc: 'Transaction patterns, frequency, and consistency' },
              { icon: BookOpen, label: 'Protocol Diversity', desc: 'DeFi protocol engagement and position history' },
            ].map(item => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="bg-tc-card border border-tc-border rounded-2xl p-4 text-left">
                  <div className="w-8 h-8 rounded-xl bg-tc-accent/10 flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4 text-tc-accent" />
                  </div>
                  <p className="text-sm font-semibold text-tc-text mb-1">{item.label}</p>
                  <p className="text-xs text-tc-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- DISCOVER TAB ----
function DiscoverTab() {
  const { wallets, loading, error } = useWalletDiscovery();
  const [selected, setSelected] = useState(null);
  const { loading: analysisLoading, error: analysisError, analysis, refresh } = useWalletAnalysis(selected);

  if (error) {
    return (
      <div className="text-center py-12 text-tc-muted text-sm">Discovery unavailable: {error}</div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Wallet list */}
      <div className="lg:col-span-2 space-y-3">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-base font-bold text-tc-text">Top Wallets</h2>
          <span className="text-xs text-tc-muted">{wallets.length} tracked</span>
        </div>
        {loading && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-tc-card border border-tc-border rounded-2xl p-4 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-10 h-10 bg-tc-border rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-tc-border rounded w-2/3" />
                    <div className="h-2 bg-tc-border rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {wallets.map(w => (
          <div key={w.address} onClick={() => setSelected(w.address)}
            className={`cursor-pointer transition-all ${selected === w.address ? 'ring-2 ring-tc-accent/50 rounded-2xl' : ''}`}>
            <WalletCard analysis={w} />
          </div>
        ))}
      </div>

      {/* Detail panel */}
      <div className="lg:col-span-3">
        {selected ? (
          <WalletDashboard
            analysis={analysis}
            loading={analysisLoading}
            error={analysisError}
            onRefresh={refresh}
          />
        ) : (
          <div className="bg-tc-card border border-tc-border rounded-2xl flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-2xl bg-tc-accent/10 border border-tc-accent/20 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-tc-accent" />
            </div>
            <p className="text-sm font-semibold text-tc-text mb-1">Select a Wallet</p>
            <p className="text-xs text-tc-muted">Click any wallet card to view its full analysis</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- ALERTS TAB ----
function AlertsTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 bg-tc-card border border-tc-border rounded-2xl p-5" style={{ height: '70vh' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-tc-text">Live Transaction Feed</h2>
          <div className="flex items-center gap-1.5 text-xs text-tc-green">
            <span className="w-2 h-2 rounded-full bg-tc-green live-dot" />
            Streaming
          </div>
        </div>
        <AlertFeed />
      </div>

      {/* Info cards */}
      <div className="space-y-4">
        <div className="bg-tc-card border border-tc-border rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-tc-text mb-3">Alert Types</h3>
          <div className="space-y-2">
            {[
              { color: 'bg-tc-green', label: 'Large Buy', desc: 'Buy orders $500+' },
              { color: 'bg-tc-red', label: 'Large Sell', desc: 'Sell orders $500+' },
              { color: 'bg-tc-yellow', label: 'Flash Swap', desc: 'DEX arbitrage swaps' },
              { color: 'bg-tc-accent', label: 'New Position', desc: 'Position opened' },
              { color: 'bg-tc-cyan', label: 'DeFi Activity', desc: 'Protocol interaction' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2.5">
                <span className={`w-2 h-2 rounded-full ${item.color}`} />
                <div>
                  <span className="text-xs font-medium text-tc-text">{item.label}</span>
                  <span className="text-xs text-tc-muted ml-2">{item.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-tc-card border border-tc-border rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-tc-text mb-3">How It Works</h3>
          <div className="space-y-3">
            {[
              { step: '1', text: 'QuickNode streams real-time Solana transactions' },
              { step: '2', text: 'Wallet trust scores are computed on-chain data' },
              { step: '3', text: 'Risk signals fire when patterns are detected' },
              { step: '4', text: 'Copy trade verdict updates in real-time' },
            ].map(item => (
              <div key={item.step} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-tc-accent/20 text-tc-accent text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {item.step}
                </span>
                <p className="text-xs text-tc-text-dim">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- ROOT APP ----
export default function App() {
  const [tab, setTab] = useState('analyze');

  return (
    <div className="min-h-screen bg-tc-bg">
      <Header activeTab={tab} onTabChange={setTab} />

      {/* Hero Banner (only on analyze tab, no active search) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {tab === 'analyze' && <AnalyzeTab />}
        {tab === 'discover' && <DiscoverTab />}
        {tab === 'alerts' && <AlertsTab />}
      </div>

      {/* Footer */}
      <footer className="border-t border-tc-border mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-tc-accent" />
            <span className="text-sm font-medium text-gradient-accent">Truechain</span>
            <span className="text-xs text-tc-muted">Wallet Intelligence & Copy Trading Safety</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-tc-muted">Powered by</span>
            <span className="text-xs font-semibold text-tc-cyan">QuickNode RPC</span>
            <span className="text-xs text-tc-muted">•</span>
            <span className="text-xs font-semibold text-tc-accent">Solana</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
