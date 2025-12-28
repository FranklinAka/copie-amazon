/** @type {import('tailwindcss').Config} */
export default {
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
        // Existing
        '18': '4.5rem',
        '88': '22rem',
        // Needed by custom CSS (@apply)
        '4.5': '1.125rem',
        '5.5': '1.375rem',
        '6.5': '1.625rem',
        '7.5': '1.875rem',
        '11': '2.75rem',
        '15': '3.75rem',
        '17.5': '4.375rem',
        '22.5': '5.625rem',
        '25': '6.25rem',
        '30': '7.5rem',
        '35': '8.75rem',
        '37.5': '9.375rem',
        '38': '9.5rem',
        '45': '11.25rem'
      },
      maxWidth: {
        // Allow max-w-28/max-w-38 in CSS
        '28': '7rem',
        '38': '9.5rem'
      },
      maxHeight: {
        // Allow max-h-30/max-h-38 in CSS
        '30': '7.5rem',
        '38': '9.5rem'
      }
    },
  },
  plugins: [],
}
