/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stability: '#D97706',
        diversification: '#F59E0B',
        valorization: '#065F46',
        antifragility: '#0284C7',
        dark: {
          900: '#0a0f0d',
          800: '#1a1f1c',
          700: '#2a2f2c',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
