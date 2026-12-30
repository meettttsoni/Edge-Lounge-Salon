import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        cream: '#F3ECE1',
        espresso: '#231914',
        espressoDeep: '#17100D',
        taupe: '#6E6055',
        champagne: '#C9A96E',
        champagneDark: '#9D7B3E',
        borderWarm: '#E5DCCB'
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};

export default config;
