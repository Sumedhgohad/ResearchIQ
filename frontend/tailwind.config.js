/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f5fa',
          100: '#e1ecf5',
          200: '#c3daec',
          300: '#94bfde',
          400: '#5f9dcd',
          500: '#3b80be',
          600: '#2a669e',
          700: '#235280',
          800: '#1e4368',
          900: '#0f2942',
          950: '#0a1a2b',
        },
        academic: {
          surface: '#ffffff',
          subtle: '#f8fafc',
          border: '#e2e8f0',
          muted: '#64748b',
          dark: '#0f172a',
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        serif: [
          'Newsreader',
          'Charter',
          'Georgia',
          'serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
}
