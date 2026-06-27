import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        wiki: ['Georgia', 'Times New Roman', 'serif'],
        creep: ['var(--font-creepster)', 'cursive'],
        mono: ['Courier New', 'Courier', 'monospace'],
      },
      colors: {
        wiki: {
          bg: '#f6f6f6',
          border: '#a2a9b1',
          link: '#0645ad',
          visited: '#0b0080',
        },
        horror: {
          dark: '#0a0a0a',
          blood: '#8b0000',
          red: '#cc0000',
          glow: '#ff2222',
        },
      },
      animation: {
        flicker: 'flicker 0.15s infinite',
        glitch: 'glitch 0.3s infinite',
        scanline: 'scanline 8s linear infinite',
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        glitch: {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(-2px, -2px)' },
          '60%': { transform: 'translate(2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' },
          '100%': { transform: 'translate(0)' },
        },
        scanline: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100%' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
