/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        coffee: {
          50: '#FBF8F4',
          100: '#F5EDE3',
          200: '#E8D6C0',
          300: '#D4B694',
          400: '#B5895D',
          500: '#8B5E3C',
          600: '#70482C',
          700: '#5B3923',
          800: '#422818',
          900: '#2B1B12',
          950: '#1A100A',
        },
      },
      boxShadow: {
        soft: '0 8px 30px -6px rgba(43, 27, 18, 0.08)',
        floating: '0 -8px 28px -6px rgba(43, 27, 18, 0.14)',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'slide-up': 'slideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
