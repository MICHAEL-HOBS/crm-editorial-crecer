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
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.5s ease-out',
        'bounce': 'bounce 1s infinite',
      },
      keyframes: {
        slideIn: {
          '0%': { 
            transform: 'translateX(100%) scale(0.8)', 
            opacity: '0' 
          },
          '100%': { 
            transform: 'translateX(0) scale(1)', 
            opacity: '1' 
          },
        },
      },
    },
  },
  plugins: [],
}