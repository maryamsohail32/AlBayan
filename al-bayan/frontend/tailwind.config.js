/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,jsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Amiri','Scheherazade New','serif'],
        urdu:   ['Noto Nastaliq Urdu','serif'],
        sans:   ['Plus Jakarta Sans','sans-serif'],
      },
      colors: {
        emerald: { 950: '#022c22' },
        gold: {
          400:'#facc15', 500:'#eab308', 600:'#ca8a04', 700:'#a16207'
        }
      },
      animation: {
        'fade-in':   'fadeIn 0.3s ease-in-out',
        'slide-up':  'slideUp 0.4s ease-out',
        'shimmer':   'shimmer 2s infinite',
        'pulse-soft':'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    {'0%':{opacity:'0'},'100%':{opacity:'1'}},
        slideUp:   {'0%':{transform:'translateY(12px)',opacity:'0'},'100%':{transform:'translateY(0)',opacity:'1'}},
        shimmer:   {'0%':{backgroundPosition:'-200% 0'},'100%':{backgroundPosition:'200% 0'}},
        pulseSoft: {'0%,100%':{opacity:'1'},'50%':{opacity:'0.6'}},
      }
    }
  },
  plugins: []
}
