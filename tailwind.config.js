/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Texte courant : Poppins ; titres (font-serif, h1-h6) : Playfair Display (Google Fonts, index.html).
        sans: ['Poppins', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        // Palette de marque "Bleu & Rose" (voir reference fournie) : remplace
        // les palettes "rose" et "blue" natives de Tailwind. Toutes les
        // classes rose-*/blue-* existantes (boutons, liens, badges...)
        // heritent de ces teintes sans avoir a toucher chaque composant.
        // Ancrages de la reference : rose-300 = FFC2D9, blue-200/300/600. Rose
        // principal (boutons/liens, rose-600) = #FF6FA5, survol (rose-700) =
        // #F0508A - choix de marque. Note : contraste du blanc sur #FF6FA5 =
        // 2,6:1 (sous la norme WCAG AA 4,5:1 signalee par Lighthouse).
        rose: {
          50: '#FFF5F9',
          100: '#FFEBF3',
          200: '#FFD6E6',
          300: '#FFC2D9',
          400: '#FFB4D0',
          500: '#FFA7C7',
          600: '#FF6FA5',
          700: '#F0508A',
          800: '#9E1F51',
          900: '#851A44',
          950: '#6B1537',
        },
        blue: {
          50: '#F3F8FE',
          100: '#E3F0FD',
          200: '#C2E1FC',
          300: '#96CBFC',
          400: '#7EB6E9',
          500: '#66A0D7',
          600: '#4E8BC4',
          700: '#306391',
          800: '#264E73',
          900: '#1D3C58',
          950: '#132739',
        },
        // Fond "papier" chaleureux (arriere-plan des pages, derriere les
        // cartes blanches) plutot qu'un blanc/gris froid.
        paper: '#F0EEE6',
      },
    },
  },
  plugins: [],
}

