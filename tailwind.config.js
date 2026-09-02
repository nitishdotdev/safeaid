/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        safety: {
          critical: '#DC2626',
          high: '#EA580C',
          moderate: '#D97706',
          low: '#059669',
          brand: '#0284C7',
          dark: '#0F172A',
        }
      }
    },
  },
  plugins: [],
}
