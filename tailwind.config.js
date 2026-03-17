/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#db2777',
          hover: '#be185d',
        },
        background: '#FAF9F6',
      },
    },
  },
  plugins: [],
}

