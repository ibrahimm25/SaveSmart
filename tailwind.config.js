/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './App.tsx', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#173a2d',
        leaf: '#2c7655',
        paper: '#f6f7f2',
        lime: '#d8ed75',
      },
      boxShadow: {
        soft: '0 12px 40px rgba(31, 56, 43, 0.08)',
      },
    },
  },
  plugins: [],
};
