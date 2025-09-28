import type { Config } from 'tailwindcss';
import { fontFamily } from 'tailwindcss/defaultTheme';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Custom color palette based on PRD and design inspiration
      colors: {
        // Primary: Deep Himalayan Blue #003366
        primary: {
          DEFAULT: '#003366',
          dark: '#00254D',
          light: '#004780',
        },
        // Accent: Adventure Orange #FF6B35
        accent: {
          DEFAULT: '#FF6B35',
          dark: '#E05D2D',
          light: '#FF8A5E',
        },
        // Neutrals
        background: '#F8F9FA', // Snow White
        text: '#212529', // Dark for readability
        'stone-gray': '#666666',
      },
      // Typography: Montserrat/Poppins Bold for Headings, Roboto/Lato for Body
      fontFamily: {
        sans: ['Roboto', 'Lato', ...fontFamily.sans],
        heading: ['Montserrat', 'Poppins', ...fontFamily.sans],
      },
      // Ensure mobile-first spacing is thumb-friendly (e.g., larger touch targets)
      spacing: {
        '13': '3.25rem', // 52px
        '15': '3.75rem', // 60px
        '18': '4.5rem', // 72px (Good touch target minimum)
      },
      // Custom animations based on "cinematic" vibe
      animation: {
        'fade-in': 'fadeIn 1s ease-in-out',
        'slide-up': 'slideUp 0.8s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config;