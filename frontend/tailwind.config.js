/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        // Vermelho base (primário do produto)
        brand: {
          50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5',
          400: '#f87171', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c',
          800: '#991b1b', 900: '#7f1d1d', 950: '#450a0a',
        },
        // Vermelho intenso/saturado (CTAs)
        crimson: {
          50: '#fff1f2', 100: '#ffe4e6', 200: '#fecdd3', 300: '#fda4af',
          400: '#fb7185', 500: '#e11d48', 600: '#be123c', 700: '#9f1239',
          800: '#881337', 900: '#4c0519',
        },
        // Coral / laranja queimado (destaques quentes)
        coral: {
          50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74',
          400: '#fb923c', 500: '#f97316', 600: '#ea580c', 700: '#c2410c',
          800: '#9a3412', 900: '#7c2d12',
        },
        // Vinho / bordeaux (fundo escuro com tom quente)
        wine: {
          500: '#7f1d1d', 600: '#6b1e1e', 700: '#581c1c',
          800: '#450a0a', 900: '#2a0606', 950: '#150303',
        },
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)',
        lift: '0 10px 25px -5px rgb(220 38 38 / 0.28)',
        'lift-crimson': '0 10px 30px -5px rgb(225 29 72 / 0.35)',
        'card-dark': '0 1px 2px 0 rgb(0 0 0 / 0.6), 0 1px 3px 0 rgb(0 0 0 / 0.4)',
      },
      backgroundImage: {
        'red-gradient': 'linear-gradient(135deg, #b91c1c 0%, #dc2626 45%, #e11d48 100%)',
        'red-gradient-dark': 'linear-gradient(135deg, #150303 0%, #450a0a 45%, #7f1d1d 100%)',
        'coral-gradient': 'linear-gradient(135deg, #e11d48 0%, #f97316 100%)',
      },
    },
  },
  plugins: [],
};
