/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        logo: ['Poppins', 'sans-serif'],
      },
      colors: {
        coffee: '#6f4e37',
        coffeeLight: '#a67c52', // light shade
        coffeeDark: '#4b3221',  // dark shade
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '26': '6.5rem',
      },
      borderRadius: {
        'xl2': '1.5rem',
      },
      boxShadow: {
        'soft': '0 4px 10px rgba(0,0,0,0.1)',
      },
      transitionProperty: {
        'height': 'height',
        'spacing': 'margin, padding',
      },
    },
  },
  plugins: [],
}
