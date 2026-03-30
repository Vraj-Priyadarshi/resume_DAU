/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        dark: { 900: '#0F0F13', 800: '#141419', 700: '#1A1A24', 600: '#252536', 500: '#2D2D40' },
        primary: { DEFAULT: '#7F77DD', light: '#9F97FF', dark: '#6560B0' },
        accent: { green: '#1D9E75', red: '#E24B4A', amber: '#EF9F27', teal: '#6EC6CA', coral: '#E08D6D' },
        muted: '#8B87A3',
        foreground: '#E8E6F0',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
