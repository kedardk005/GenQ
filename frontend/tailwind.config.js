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
          50: '#fdf2f8',   // Light pink
          100: '#fce7f3',  // Soft pink
          200: '#fbcfe8',  // Baby pink
          300: '#f9a8d4',  // Light magenta
          400: '#f472b6',  // Hot pink
          500: '#ec4899',  // Vibrant pink
          600: '#db2777',  // Bold pink
          700: '#be185d',  // Deep pink
          800: '#9d174d',  // Darker pink
          900: '#831843',  // Dark pink
          950: '#500724',  // Very dark pink
        },
        accent: {
          50: '#f0f9ff',   // Light blue
          100: '#e0f2fe',  // Soft blue
          200: '#bae6fd',  // Light cyan
          300: '#7dd3fc',  // Cyan
          400: '#38bdf8',  // Bright blue
          500: '#0ea5e9',  // Sky blue
          600: '#0284c7',  // Ocean blue
          700: '#0369a1',  // Deep blue
          800: '#075985',  // Navy blue
          900: '#0c4a6e',  // Dark navy
        },
        neon: {
          green: '#39ff14',  // Neon green
          yellow: '#ffff00', // Neon yellow
          orange: '#ff6600', // Neon orange
          purple: '#bf00ff', // Neon purple
          cyan: '#00ffff',   // Neon cyan
        },
        neutral: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#0a0a0a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem',
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
        '7xl': '4.5rem',
        '8xl': '6rem',
        '9xl': '8rem',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.06)',
        'medium': '0 4px 16px rgba(0, 0, 0, 0.08)',
        'large': '0 8px 32px rgba(0, 0, 0, 0.12)',
        'neon': '0 0 20px rgba(236, 72, 153, 0.6)',
        'neon-blue': '0 0 20px rgba(14, 165, 233, 0.6)',
        'neon-green': '0 0 20px rgba(57, 255, 20, 0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 2s ease-in-out infinite',
        'gradient': 'gradient 8s ease infinite',
      },
      keyframes: {
        gradient: {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          }
        }
      }
    },
  },
  plugins: [],
}
