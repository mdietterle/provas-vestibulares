/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        prova: {
          bg: '#F7F8FA',
          surface: '#FFFFFF',
          'surface-muted': '#EEF1F5',
          'ink-900': '#0E1B2E',
          'ink-700': '#334155',
          'ink-500': '#5B6B80',
          'ink-400': '#8494A9',
          line: '#DCE3EC',
          'navy-900': '#0B2547',
          'navy-700': '#123A6D',
          primary: '#0B5FA5',
          'primary-hover': '#094E88',
          'primary-soft': '#E3EFF9',
          'teal-600': '#0E7C7B',
          'teal-soft': '#E0F2F1',
          'amber-600': '#B45309',
          'amber-500': '#D97706',
          'amber-soft': '#FEF3C7',
          success: '#15803D',
          warning: '#B45309',
          danger: '#B91C1C',
          focus: '#2563EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        brand: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sm: '0 1px 2px rgb(14 27 46 / 0.06)',
        md: '0 8px 24px rgb(14 27 46 / 0.08)',
        lg: '0 24px 48px rgb(14 27 46 / 0.12)',
      },
      borderRadius: {
        input: 'var(--radius-input)',
        card: 'var(--radius-card)',
        mock: 'var(--radius-mock)',
        pill: 'var(--radius-pill)',
      },
    },
  },
  plugins: [],
}