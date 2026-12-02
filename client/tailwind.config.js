/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        page: '#FAFAF7', surface: '#FFFFFF', ink: '#14171A',
        'ink-secondary': '#5B616B', 'ink-muted': '#8A9099', border: '#E4E4DD',
        accent: { DEFAULT: '#1F5F4A', hover: '#174A39', tint: '#E8F1ED' },
        status: {
          gray: { bg: '#F0F1F0', text: '#4D5451' },
          green: { bg: '#E8F1ED', text: '#174A39' },
          amber: { bg: '#F8F0DE', text: '#765518' },
          red: { bg: '#F8E9E6', text: '#8A3529' }
        }
      },
      fontFamily: { sans: ['DM Sans', 'sans-serif'], serif: ['Instrument Serif', 'Georgia', 'serif'] },
      borderRadius: { control: '6px', card: '8px' },
      maxWidth: { content: '1120px' },
      boxShadow: { floating: '0 8px 24px rgba(20, 23, 26, 0.10)' }
    }
  },
  plugins: []
};
