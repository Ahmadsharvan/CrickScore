/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'cricket-green': '#1a472a',
        'cricket-dark': '#0d1117',
        'cricket-card': '#161b22',
        'cricket-border': '#30363d',
        'cricket-accent': '#f97316',
        'cricket-gold': '#f59e0b',
        'cricket-blue': '#3b82f6'
      },
      fontFamily: {
        sports: ['Rajdhani', 'system-ui', 'sans-serif'],
        display: ['Bebas Neue', 'system-ui', 'sans-serif']
      },
      animation: {
        'score-pop': 'scorePop 0.5s ease-out',
        'boundary': 'boundaryFlash 1s ease-in-out',
        'wicket': 'wicketShake 0.5s ease-in-out',
        'float': 'float 3s ease-in-out infinite'
      },
      keyframes: {
        scorePop: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' }
        },
        boundaryFlash: {
          '0%, 100%': { backgroundColor: 'transparent' },
          '50%': { backgroundColor: 'rgba(249, 115, 22, 0.3)' }
        },
        wicketShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' }
        }
      }
    }
  },
  plugins: []
};
