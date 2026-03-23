/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        glass: {
          DEFAULT: 'rgba(255, 255, 255, 0.4)',
          border: 'rgba(255, 255, 255, 0.6)',
        },
        accent: {
          cyan: '#06b6d4',
          purple: '#8b5cf6',
          orange: '#f97316',
          green: '#22c55e',
          blue: '#3b82f6',
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(6, 182, 212, 0.2)',
        'glow-purple': '0 0 15px rgba(139, 92, 246, 0.2)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.05)',
        'glass-lg': '0 20px 40px rgba(0, 0, 0, 0.08)',
      },
      backgroundImage: {
        'soft-gradient': 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
}