/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fintech: {
          bg: {
            dark: '#06120C',
            light: '#F5F2EB', // Warm Linen
          },
          card: {
            dark: '#173A2B',
            light: '#FFFFFF',
          },
          border: {
            dark: '#2F5D46',
            light: '#E7E2D7', // Warm border
          },
          brand: {
            DEFAULT: '#1E4D3B',
            light: '#173D2E',
          },
          mint: {
            DEFAULT: '#D97706',
            light: '#B45309',
          },
          rose: {
            DEFAULT: '#E07856',
            light: '#E11D48',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
