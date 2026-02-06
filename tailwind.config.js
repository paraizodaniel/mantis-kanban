/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        mantis: {
          new: '#fcbdbd',
          feedback: '#e3b7eb',
          acknowledged: '#ffcd85',
          confirmed: '#fff494',
          assigned: '#c2dfff',
          resolved: '#d2f5b0',
          closed: '#c9ccc4',
        }
      },
      animation: {
        'slide-in': 'slideIn 0.3s ease',
        'scale-in': 'scaleIn 0.25s ease',
        'fade-in': 'fadeIn 0.2s ease',
      },
      keyframes: {
        slideIn: {
          from: { transform: 'translateX(100px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
