import React, { useMemo, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { AuthProvider } from './lib/auth-context';
import App from './App';
import './index.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.eitherway.ai';

// Use Eitherway RPC proxy — never expose Quicknode directly
const SOLANA_RPC = `${API_BASE_URL}/api/quicknode/rpc/solana`;

const connectionConfig = {
  commitment: 'confirmed',
  disableRetryOnRateLimit: true,
};

function useSolflareRecommended() {
  useEffect(() => {
    const STYLE_ID = 'solflare-recommended-styles';
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = `
        .wallet-adapter-modal-list li.solflare-recommended {
          order: -1;
          border: 1px solid rgba(252, 163, 17, 0.4) !important;
          border-radius: 8px !important;
          background: rgba(252, 163, 17, 0.08) !important;
        }
        .solflare-recommended-badge {
          display: inline-flex; align-items: center;
          background: linear-gradient(135deg, #FCA311, #E8920D);
          color: #000; font-size: 10px; font-weight: 700;
          padding: 2px 8px; border-radius: 4px;
          margin-left: auto; letter-spacing: 0.5px; text-transform: uppercase;
        }
      `;
      document.head.appendChild(style);
    }

    function promoteSolflare(modalList) {
      const items = modalList.querySelectorAll('li');
      let solflareItem = null;
      items.forEach(li => {
        const btn = li.querySelector('.wallet-adapter-button');
        if (btn && btn.textContent?.toLowerCase().includes('solflare')) solflareItem = li;
      });
      if (solflareItem && !solflareItem.classList.contains('solflare-recommended')) {
        modalList.prepend(solflareItem);
        solflareItem.classList.add('solflare-recommended');
        const btn = solflareItem.querySelector('.wallet-adapter-button');
        if (btn && !btn.querySelector('.solflare-recommended-badge')) {
          const badge = document.createElement('span');
          badge.className = 'solflare-recommended-badge';
          badge.textContent = 'Recommended';
          btn.appendChild(badge);
        }
      }
    }

    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType === 1) {
            const el = node;
            const list = el.classList?.contains('wallet-adapter-modal-list')
              ? el : el.querySelector?.('.wallet-adapter-modal-list');
            if (list) promoteSolflare(list);
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
}

function Root() {
  useSolflareRecommended();
  const wallets = useMemo(() => [], []);

  return (
    <AuthProvider>
      <ConnectionProvider endpoint={SOLANA_RPC} config={connectionConfig}>
        <WalletProvider wallets={wallets} autoConnect={false}>
          <WalletModalProvider>
            <App />
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(<Root />);
