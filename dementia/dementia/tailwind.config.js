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
        teal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        assam: {
          gold: '#f59e0b',
          amber: '#d97706',
          darkgold: '#b45309',
          cream: '#fefce8',
          tea: '#166534',
          silk: '#e11d48',
          river: '#0284c7',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Lora', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(13, 148, 136, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'card': '0 10px 30px -5px rgba(0, 0, 0, 0.06), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
        'elderly': '0 8px 30px rgba(0, 0, 0, 0.12)',
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      fontSize: {
        'elder-sm': ['1.125rem', { lineHeight: '1.75rem' }],
        'elder-base': ['1.25rem', { lineHeight: '2rem' }],
        'elder-lg': ['1.5rem', { lineHeight: '2.25rem' }],
        'elder-xl': ['1.875rem', { lineHeight: '2.5rem' }],
        'elder-2xl': ['2.25rem', { lineHeight: '2.75rem' }],
      }
    },
  },
  plugins: [],
}
