/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./App.tsx",
  ],
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: '#000000',
          sub: '#050505',
          card: '#0a0a0a',
          elevated: '#111111',
          surface: '#080808',
        },
        spectral: {
          cyan: '#22D3EE',
          indigo: '#818CF8',
          fuchsia: '#D946EF',
        },
        'user-bubble': '#001f3f',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'monospace'],
      },
      animation: {
        'spectral-rotate': 'spectral-rotate 3s linear infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'scale-active': 'scale-active 0.2s ease-out',
        'beam-in': 'beam-in 1.5s ease-in-out infinite',
        'scatter': 'scatter 1.5s ease-in-out infinite',
      },
      keyframes: {
        'spectral-rotate': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(34, 211, 238, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(217, 70, 239, 0.4)' },
        },
        'scale-active': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.25)' },
        },
        'beam-in': {
          '0%': { strokeDashoffset: '20', opacity: '0' },
          '20%': { opacity: '1' },
          '50%': { strokeDashoffset: '0', opacity: '1' },
          '51%': { opacity: '0' },
          '100%': { strokeDashoffset: '0', opacity: '0' },
        },
        'scatter': {
          '0%': { strokeDashoffset: '30', opacity: '0' },
          '45%': { strokeDashoffset: '30', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { strokeDashoffset: '0', opacity: '0' },
        },
      },
      boxShadow: {
        'glow-cyan': '0 0 30px rgba(34, 211, 238, 0.3)',
        'glow-indigo': '0 0 30px rgba(129, 140, 248, 0.3)',
        'glow-fuchsia': '0 0 30px rgba(217, 70, 239, 0.3)',
        'glow-spectral': '0 0 20px rgba(34, 211, 238, 0.15), 0 0 40px rgba(129, 140, 248, 0.1)',
      },
    },
  },
  plugins: [],
}
