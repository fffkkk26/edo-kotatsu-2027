/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        manga: {
          ink: '#2E2420',
          paper: '#FCF6E8',
          paperWarm: '#FFFDF7',
          halftone: '#E6DCC8',
          nightDeep: '#1C2740',
          nightDusk: '#2B3B5C',
          amberGlow: '#F6B06C',
          creamGlow: '#FFE4B5',
          camellia: '#D95843',
          matcha: '#82A37E',
          sakura: '#F2B8B5',
        },
      },
      fontFamily: {
        sans: [
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          '-apple-system',
          'BlinkMacSystemFont',
          'sans-serif',
        ],
        serif: [
          '"Songti SC"',
          '"STSong"',
          '"SimSun"',
          '"Noto Serif SC"',
          'Georgia',
          'serif',
        ],
      },
    },
  },
  plugins: [],
};
