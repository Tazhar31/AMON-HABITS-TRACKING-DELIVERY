/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: 'rgb(var(--app-bg-rgb) / <alpha-value>)',
          900: 'rgb(var(--sidebar-bg-rgb) / <alpha-value>)',
          800: 'rgb(var(--surface-rgb) / <alpha-value>)',
          700: 'rgb(var(--surface-secondary-rgb) / <alpha-value>)',
          600: 'rgb(var(--border-rgb) / <alpha-value>)',
        },
        slate: {
          50: 'rgb(var(--text-primary-rgb) / <alpha-value>)',
          100: 'rgb(var(--text-primary-rgb) / <alpha-value>)',
          200: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
          300: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
          400: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
          500: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
          600: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
        },
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        success: 'rgb(var(--success-rgb) / <alpha-value>)',
        warning: 'rgb(var(--warning-rgb) / <alpha-value>)',
        danger: 'rgb(var(--danger-rgb) / <alpha-value>)',
        secondary: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
        muted: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
