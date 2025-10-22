/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./scripts/**/*.js",
    "./src/**/*.css"
  ],
  theme: {
    extend: {
      colors: {
        'amazon-orange': '#ffd814',
        'amazon-orange-hover': '#f7ca00',
        'amazon-orange-border': '#fcd200',
        'amazon-orange-border-hover': '#f2c200',
        'amazon-blue': '#017cb6',
        'amazon-blue-hover': '#c45000',
        'amazon-dark': '#131921',
        'amazon-light-gray': '#f0f0f0',
        'amazon-border-gray': '#d5d9d9',
        'amazon-text-gray': '#212121',
        'amazon-success': '#067d62',
        'amazon-warning': '#f08804',
        'amazon-search-bg': '#febd69'
      },
      fontFamily: {
        'roboto': ['Roboto', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'amazon': '0 2px 5px rgba(213, 217, 217, 0.5)',
        'amazon-focus': '0 0 0 2px rgb(255, 153, 0)',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      }
    },
  },
  plugins: [],
}
