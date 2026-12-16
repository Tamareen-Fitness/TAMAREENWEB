/** @type {import('tailwindcss').Config} */
export default {
  content: {
    relative: true,
    files: ['./index.html', './App.tsx', './components/**/*.tsx', './pages/**/*.tsx'],
  },
  theme: {
    extend: {
      colors: {
        // Same palette as the mobile app (src/Constants/Theme/colors.ts).
        app: {
          bg: '#333333',       // page background
          surface: '#242424',  // sheets, bars, big panels
          card: '#272628',      // class / studio / event cards
          raised: '#3B3B3B',    // chips and pills on a surface
          line: '#505050',
          lime: '#BCE851',      // lime fill: chips, selected, accents
          muted: 'rgba(255,255,255,0.65)',
          grey: 'rgba(255,255,255,0.45)',
        },
        brand: {
          400: '#caff5e',
          500: '#abe225',       // brand master lime (logo bars)
          600: '#8cb81d',
          900: '#2a3a05',
          glow: '#abe225',
        },
      },
      borderRadius: {
        // The app's rounded panels (login panel / sheets / cards).
        panel: '40px',
        sheet: '28px',
        tile: '18px',
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        outfit: ['Outfit', 'system-ui', 'sans-serif'],
        // Heavy slanted condensed display face for the sporty headlines.
        display: ['Archivo', 'Outfit', 'system-ui', 'sans-serif'],
        anton: ['Anton', 'Impact', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
