/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        app: {
          bg: '#0B1120',
          sidebar: '#0F172A',
          card: '#151F32',
          elevated: '#1B2940',
          primary: '#818CF8',
          accent: '#38BDF8',
          text: '#F1F5F9',
          secondary: '#94A3B8',
          border: '#263449',
          success: '#34D399',
          warning: '#FBBF24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
