/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        navy: {
          950: '#050A18',
          900: '#0A1226',
          850: '#0E1832',
          800: '#122042',
          700: '#1B2E5A',
          600: '#27407040',
        },
        brand: {
          50: '#EAF2FF',
          100: '#D6E5FF',
          200: '#ADC9FF',
          300: '#7FA9FF',
          400: '#4C86FF',
          500: '#2563FF',
          600: '#1A4BE0',
          700: '#163AB0',
          800: '#132D84',
          900: '#101F55',
        },
        violetx: {
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        emeraldx: { 400: '#34D399', 500: '#10B981' },
        amberx: { 400: '#FBBF24', 500: '#F59E0B' },
        rosex: { 400: '#FB7185', 500: '#F43F5E' },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'float-slow': 'floatY 7s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        floatY: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      boxShadow: {
        glow: '0 0 40px rgba(37,99,255,0.35)',
        card: '0 10px 40px -12px rgba(2,6,23,0.25)',
      },
    },
  },
  plugins: [],
};
