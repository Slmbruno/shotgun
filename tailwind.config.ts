import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      sm: '576px',
      md: '768px',
      lg: '992px',
      xl: '1200px',
      xxl: '1580px',
      'custom-query': { raw: '(min-height: 1020px)' },
    },
    extend: {
      fontFamily: {
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: '#C4FFAF',
          light: '#D9FBCD',
          dark: '#94C284',
          hover: '#EB336F',
          focus: '#EA1A5F',
        },
        secondary: {
          DEFAULT: '#455F90',
          light: '#7DA4ED',
          dark: '#233048',
          hover: '#3A4F78',
          focus: '#2E4060',
        },
        background: {
          DEFAULT: '#131520',
          surface: '#181A27',
          surface1: '#25293D',
          surface2: '#2D3247',
          surface3: '#353B52',
        },
        hover: {
          DEFAULT: '#1A1E31',
          secondary: '#1F2437',
          surface1: '#2A2F46',
        },
        border: {
          DEFAULT: '#3C435D',
          secondary: '#2D3247',
          background: '#21263D',
        },
        text: {
          DEFAULT: '#ECEFF6',
          secondary: '#A9B0D1',
          primary: '#FF7BA7',
          muted: '#606B83',
        },
        profit: {
          light: '#9FF5BE',
          DEFAULT: '#4DFA8C',
          dark: '#203A29',
        },
        loss: {
          light: '#F98E93',
          DEFAULT: '#FA4D56',
          dark: '#7D262B',
          hover: '#F73B45',
          focus: '#E32730',
        },
        yellow: {
          DEFAULT: '#F9A150',
          secondary: '#C2956C',
        },
        progress: {
          DEFAULT: '#FA954D',
          secondary: '#1E1C24',
          dark: '#4D3728',
        },
        planned: {
          DEFAULT: '#48F4FF',
          dark: '#2B5E61',
        },
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
    backgroundImage: {
      'radial-dark': '',
    },
  },
  plugins: [require('tailwindcss-animate')],
}
export default config
