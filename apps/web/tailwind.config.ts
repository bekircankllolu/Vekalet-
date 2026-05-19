import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        leaf: '#315d26',
        moss: '#6f8a45',
        soil: '#3e3429',
        paper: '#fffdf8',
        cream: '#f5efe4',
        line: '#e8dfd1',
      },
      boxShadow: {
        soft: '0 18px 55px rgba(58, 45, 25, 0.12)',
      },
    },
  },
  plugins: [],
} satisfies Config;
