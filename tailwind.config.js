/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Background layers
        background: '#0e0e0e',
        'surface-container-lowest': '#000000',
        'surface-container-low': '#131313',
        'surface-container': '#1a1a1a',
        'surface-container-high': '#20201f',
        'surface-container-highest': '#262626',
        'surface-bright': '#2c2c2c',
        // Accent / Primary
        primary: '#ff9157',
        'primary-container': '#ff7a2c',
        'primary-dim': '#ff7520',
        'on-primary': '#000000',
        // Text
        'on-surface': '#ffffff',
        'on-surface-variant': '#adaaaa',
        // Outline
        'outline-variant': '#484847',
        'surface-tint': '#ff9157',
        // Light mode overrides via CSS vars
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        md: '0.75rem',
        xl: '1.5rem',
      },
      backdropBlur: {
        'glass': '20px',
      },
    },
  },
  plugins: [],
}
