/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B0C11',
        surface: '#15171F',
        accent: '#DFA64B',
        muted: '#8B90A0',
        line: 'rgba(255,255,255,0.10)',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: { shell: '72rem' },
      letterSpacing: { tightest: '-0.035em' },
    },
  },
  plugins: [],
}
