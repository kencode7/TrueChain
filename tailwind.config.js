/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tc: {
          bg:           'rgb(var(--tc-bg) / <alpha-value>)',
          surface:      'rgb(var(--tc-surface) / <alpha-value>)',
          card:         'rgb(var(--tc-card) / <alpha-value>)',
          border:       'rgb(var(--tc-border) / <alpha-value>)',
          accent:       'rgb(var(--tc-accent) / <alpha-value>)',
          'accent-dim': 'rgb(var(--tc-accent-dim) / <alpha-value>)',
          cyan:         'rgb(var(--tc-cyan) / <alpha-value>)',
          green:        'rgb(var(--tc-green) / <alpha-value>)',
          yellow:       'rgb(var(--tc-yellow) / <alpha-value>)',
          red:          'rgb(var(--tc-red) / <alpha-value>)',
          orange:       'rgb(var(--tc-orange) / <alpha-value>)',
          muted:        'rgb(var(--tc-muted) / <alpha-value>)',
          text:         'rgb(var(--tc-text) / <alpha-value>)',
          'text-dim':   'rgb(var(--tc-text-dim) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'glow-accent': 'radial-gradient(ellipse at top, rgba(255,239,70,0.12) 0%, transparent 70%)',
        'glow-green':  'radial-gradient(ellipse at top, rgba(16,185,129,0.15) 0%, transparent 70%)',
        'glow-red':    'radial-gradient(ellipse at top, rgba(239,68,68,0.15) 0%, transparent 70%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow':  'spin 4s linear infinite',
        'fade-in':    'fadeIn 0.5s ease-in-out',
        'slide-up':   'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(16px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
    },
  },
  plugins: [],
}
