/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx,html}",  // added html for flexibility
    "./public/**/*.html"                 // in case static HTML is used
  ],
  theme: {
    extend: {
      // Custom colors, fonts, spacing can be added here for design consistency
      colors: {
        primary: '#1D4ED8',   // example blue accent
        secondary: '#9333EA', // example purple accent
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'], // popular modern font
      },
      transitionDuration: {
        DEFAULT: '300ms', // smooth default transition timing
      },
    },
  },
  plugins: [
    require("daisyui"),
    require('@tailwindcss/typography'),  // for better prose styling
    require('@tailwindcss/forms'),       // styled form controls
    require('@tailwindcss/aspect-ratio') // handle aspect ratios cleanly
  ],
  daisyui: {
    themes: ["corporate", "business", "light", "dark"], // added light and dark for mode flexibility
    base: true,
    styled: true,
    utils: true,
    logs: false,
    rtl: false,
  },
  // Enable JIT mode explicitly for Tailwind v3+ (optional if v3+ is used)
  // mode: 'jit',
  future: {
    hoverOnlyWhenSupported: true, // improves CSS output for unsupported browsers
  },
}
