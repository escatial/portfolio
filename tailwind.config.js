/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0d12',
        surface: '#12151d',
        accent: '#38e0c0',
        muted: '#8b93a7',
        line: 'rgba(255,255,255,0.09)',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: { shell: '72rem' },
    },
  },
  plugins: [],
}
