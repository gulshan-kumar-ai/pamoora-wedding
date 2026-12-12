import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  // Phones have no hover: without this, a tapped button can stay highlighted
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // The one palette, also set as CSS variables in src/index.css
        sindoor: '#9E1B32',
        marigold: {
          DEFAULT: '#E8A33D',
          deep: '#C27A1F',
        },
        'maroon-night': '#2A0F14',
        ink: '#3B2416',
        // The saffron, crimson, gold, ivory and charcoal names are kept for the pieces that have
        // not been converted yet; their values track the new palette so the look stays consistent
        saffron: {
          DEFAULT: '#E8A33D', // marigold
          light: '#F0B966',
          dark: '#C27A1F',
        },
        crimson: {
          DEFAULT: '#9E1B32', // sindoor
          light: '#B83A52',
          dark: '#7A1225',
        },
        gold: {
          DEFAULT: '#C9A24B',
          light: '#E2CA82',
          pale: '#F2E3B8',
          dark: '#8B6B1F',
        },
        ivory: {
          DEFAULT: '#FBF5EA',
          deep: '#F3E8D0',
        },
        charcoal: {
          DEFAULT: '#3B2416', // ink
          soft: '#5A3D2A',
        },
        // The royal palette of the hero (palace entrance): burgundy names, antique-gold titles and
        // rules, warm ivory panels, traditional red accents. `gold-deep` is the antique gold dark
        // enough to read as small text on ivory.
        royal: {
          burgundy: '#571A1C',
          gold: '#B89552',
          'gold-deep': '#86672A',
          ivory: '#F4E8D0',
          red: '#8E3025',
        },
      },
      fontFamily: {
        // Noto Naskh Arabic draws the Urdu and Sindhi letters; Latin text keeps the first font
        display: ['"Cormorant Garamond"', '"Noto Naskh Arabic"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Naskh Arabic"', 'Inter', 'system-ui', 'sans-serif'],
        deva: ['"Noto Serif Devanagari"', '"Nirmala UI"', 'serif'],
        // The invitation card: classical capitals for the mantra and dates, a script for the names
        caps: ['Cinzel', '"Noto Naskh Arabic"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', '"Noto Naskh Arabic"', 'cursive'],
      },
      keyframes: {
        glow: {
          '0%, 100%': { opacity: '0.75', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.08)' },
        },
        drift: {
          '0%': { transform: 'translateX(-6%)' },
          '100%': { transform: 'translateX(6%)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        glow: 'glow 2.6s ease-in-out infinite',
        drift: 'drift 18s ease-in-out infinite alternate',
        'drift-slow': 'drift 28s ease-in-out infinite alternate-reverse',
        'spin-slow': 'spin-slow 90s linear infinite',
        twinkle: 'twinkle 3s ease-in-out infinite',
      },
    },
  },
  plugins: [
    // Phones held sideways (short and wide): `short:` classes. A plugin variant rather than a
    // raw screen, which would switch off Tailwind's min-[…] / max-[…] variants.
    plugin(({ addVariant }) => addVariant('short', '@media (orientation: landscape) and (max-height: 500px)')),
  ],
};
