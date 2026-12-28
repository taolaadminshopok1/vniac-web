/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0A0C',
        cream: '#F5F0E6',
        crimson: {
          DEFAULT: '#DC2626',
          deep: '#7F1212',
          void: '#120303',
        },
        cobalt: {
          DEFAULT: '#0A1C40',
          void: '#030814',
        },
        copper: '#C86D2D',
      },
      fontFamily: {
        display: ['"Anton"', 'Impact', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
