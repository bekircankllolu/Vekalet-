import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F8F7F2',
        ink: '#222222',
        muted: '#6D6A62',
        line: '#E1DDD3',
        vefa: '#1E6F5C',
        gold: '#C88A3D',
      },
    },
  },
  plugins: [],
} satisfies Config;
