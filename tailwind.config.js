/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
    "./error.vue",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        felt: {
          950: '#07100d',
          900: '#0b1713',
          800: '#11251f',
          700: '#18362d',
        },
        brass: {
          100: '#fcf2cc',
          200: '#f5dfa0',
          300: '#e8c468',
          400: '#d4a942',
          500: '#b88b28',
          600: '#8f6718',
          700: '#64470e',
        },
        ivory: '#f7f3ea',
      },
      boxShadow: {
        panel: '0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(245, 223, 160, 0.12)',
        brass: '0 8px 24px rgba(184, 139, 40, 0.28), inset 0 1px 0 rgba(255, 248, 220, 0.45)',
      },
    },
  },
  plugins: [],
}
