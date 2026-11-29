import type { Config } from 'tailwindcss';

// Colours of the public website come from CSS variables (see app/globals.css),
// so the light and dark themes switch without changing any class names.
const rgb = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'site-bg': rgb('site-bg'),
        'site-surface': rgb('site-surface'),
        'site-surface2': rgb('site-surface2'),
        'site-text': rgb('site-text'),
        'site-muted': rgb('site-muted'),
        'site-border': rgb('site-border'),
        'site-accent': rgb('site-accent'),
        'site-accent2': rgb('site-accent2'),
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s ease-out both',
        float: 'float 6s ease-in-out infinite',
        marquee: 'marquee 35s linear infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
      },
      boxShadow: {
        glow: '0 0 40px -12px rgb(var(--site-accent) / 0.5)',
      },
    },
  },
  plugins: [],
};

export default config;
