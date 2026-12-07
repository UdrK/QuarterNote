/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['var(--theme-font-mono)'],
        sans: ['var(--theme-font-mono)'],
      },
      colors: {
        theme: {
          bg: 'var(--theme-bg)',
          panel: 'var(--theme-panel)',
          card: 'var(--theme-card)',
          surface: 'var(--theme-surface)',
          border: 'var(--theme-border)',
          'border-dim': 'var(--theme-border-dim)',
          'border-subtle': 'var(--theme-border-subtle)',
          accent: 'var(--theme-accent)',
          'accent-hover': 'var(--theme-accent-hover)',
          'accent-contrast': 'var(--theme-accent-contrast)',
          text: 'var(--theme-text)',
          'text-dim': 'var(--theme-text-dim)',
          'text-bright': 'var(--theme-text-bright)',
          highlight: 'var(--theme-highlight)',
          success: 'var(--theme-success)',
          danger: 'var(--theme-danger)',
          'active-bg': 'var(--theme-active-bg)',
          'header-bg': 'var(--theme-header-bg)',
          'header-fg': 'var(--theme-header-fg)',
          'badge-bg': 'var(--theme-badge-bg)',
          'badge-fg': 'var(--theme-badge-fg)',
        },
      },
    },
  },
  plugins: [],
};
