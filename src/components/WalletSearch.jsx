import React, { useState, useRef } from 'react';
import { Search, X, Loader2, ChevronRight } from 'lucide-react';

const EXAMPLE_WALLETS = [
  '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh',
  'FWznbcNXWQuHTawe9RxvQ2LdCENssh12dsznf4RiouN5',
];

export default function WalletSearch({ value, onChange, onSearch, loading = false, size = 'normal' }) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const handleKey = (e) => {
    if (e.key === 'Enter') onSearch?.();
  };

  const clear = () => {
    onChange?.('');
    inputRef.current?.focus();
  };

  const small = size === 'small';

  return (
    <div className="w-full">
      <div className={`relative flex items-center bg-tc-card border rounded-2xl transition-all duration-200 ${
        focused ? 'border-tc-accent/60 shadow-lg shadow-tc-accent/10' : 'border-tc-border hover:border-tc-border/80'
      } ${small ? 'h-10' : 'h-14'}`}>
        {loading
          ? <Loader2 className={`${small ? 'ml-3 w-4 h-4' : 'ml-4 w-5 h-5'} text-tc-accent animate-spin flex-shrink-0`} />
          : <Search className={`${small ? 'ml-3 w-4 h-4' : 'ml-4 w-5 h-5'} text-tc-muted flex-shrink-0`} />
        }
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => onChange?.(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKey}
          placeholder="Enter Solana wallet address..."
          className={`flex-1 bg-transparent outline-none text-tc-text placeholder-tc-muted font-mono
            ${small ? 'text-xs px-2' : 'text-sm px-3'}`}
          autoComplete="off"
          spellCheck={false}
        />
        {value && (
          <button onClick={clear} className="mr-2 text-tc-muted hover:text-tc-text transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          onClick={onSearch}
          disabled={!value || loading}
          className={`${small ? 'mr-2 px-3 py-1.5 text-xs' : 'mr-2 px-4 py-2 text-sm'} bg-tc-accent hover:bg-tc-accent-dim disabled:opacity-50 disabled:cursor-not-allowed text-black rounded-xl font-semibold transition-all flex-shrink-0`}
        >
          Analyze
        </button>
      </div>

      {/* Quick examples */}
      {!value && size !== 'small' && (
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <span className="text-xs text-tc-muted">Try:</span>
          {EXAMPLE_WALLETS.map(addr => (
            <button
              key={addr}
              onClick={() => { onChange?.(addr); setTimeout(() => onSearch?.(), 50); }}
              className="flex items-center gap-1 text-xs text-tc-accent hover:text-tc-cyan font-mono bg-tc-accent/5 border border-tc-accent/20 hover:border-tc-accent/40 px-2 py-0.5 rounded-lg transition-colors"
            >
              {addr.slice(0, 8)}... <ChevronRight className="w-3 h-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
