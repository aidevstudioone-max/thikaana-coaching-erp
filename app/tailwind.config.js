/** @type {import('tailwindcss').Config} */
// "OMR sheet" design system: answer-sheet paper, ink-navy, and the
// pink-red print of an OMR form. `slate` is remapped to warm paper/ink
// neutrals and `brand` to OMR pink, so every screen picks up the theme.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff0f4',
          100: '#ffdde7',
          200: '#ffbdd0',
          300: '#ff8fb0',
          400: '#fb5d8b',
          500: '#ef3a6e',
          600: '#d81f58',
          700: '#b51548',
          800: '#931440',
          900: '#7a153a',
          950: '#45061c'
        },
        slate: {
          50: '#faf9f6',
          100: '#f3f1ec',
          200: '#e6e3db',
          300: '#d2cec3',
          400: '#a39f95',
          500: '#76736c',
          600: '#57554f',
          700: '#3c3b38',
          800: '#24262d',
          900: '#141c33',
          950: '#0b1122'
        }
      },
      fontFamily: {
        sans: ['Onest', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Onest', 'system-ui', 'sans-serif'],
        mono: ['"Azeret Mono"', 'ui-monospace', 'monospace']
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'none' } },
        fill: { '0%': { transform: 'scale(0)' }, '70%': { transform: 'scale(1.15)' }, '100%': { transform: 'scale(1)' } }
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.22,1,.3,1) both',
        fill: 'fill .35s cubic-bezier(.22,1,.3,1) both'
      }
    }
  },
  plugins: []
}
