/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // THEME: deep raspberry-plum backgrounds ('midnight'), pink accents ('gold' = main accent), pink-tinted cream text
        midnight: { 950: '#2b0b20', 900: '#3a1030', 800: '#4d1239', 700: '#6b1d4d', 600: '#86275f' },
        cream: { DEFAULT: '#fff0f5', 50: '#fffafc', 100: '#fff0f5', 200: '#ffe0ec', 300: '#ffcfe0' },
        blush: { DEFAULT: '#ffa8cb', 300: '#ffd0e1', 400: '#ffa8cb', 500: '#f06ea5', 600: '#d94f86' },
        gold: { DEFAULT: '#ff9ec4', 200: '#ffe0ec', 300: '#ffd1e3', 400: '#ff9ec4', 500: '#e8709f', 600: '#c9457f' },
        ink: '#4a1a35',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        hand: ['Caveat', '"Segoe Script"', 'cursive'],
      },
      boxShadow: {
        polaroid: '0 1px 1px rgba(0,0,0,.25), 0 14px 28px -8px rgba(0,0,0,.55), 0 30px 60px -20px rgba(0,0,0,.6)',
        lift: '0 2px 2px rgba(0,0,0,.25), 0 26px 44px -10px rgba(0,0,0,.65), 0 50px 90px -24px rgba(0,0,0,.7)',
        glow: '0 0 40px -6px rgba(255,158,196,.5)',
      },
      keyframes: {
        twinkle: { '0%,100%': { opacity: '.25', transform: 'scale(.8)' }, '50%': { opacity: '1', transform: 'scale(1.15)' } },
        bob: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(8px)' } },
        shimmer: { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
        drift: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(3%,-4%,0)' } },
        flicker: { '0%,100%': { opacity: '.85' }, '45%': { opacity: '1' }, '70%': { opacity: '.78' } },
        eq: { '0%,100%': { transform: 'scaleY(.35)' }, '50%': { transform: 'scaleY(1)' } },
      },
      animation: {
        twinkle: 'twinkle 3.4s ease-in-out infinite',
        bob: 'bob 2.4s ease-in-out infinite',
        shimmer: 'shimmer 6s linear infinite',
        drift: 'drift 18s ease-in-out infinite',
        flicker: 'flicker 5s ease-in-out infinite',
        eq: 'eq 1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
