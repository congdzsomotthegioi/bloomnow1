tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['Inter', 'ui-monospace', 'monospace'],
      },
      colors: {
        palette: {
          jasmine: '#FFFAF4',
          teaRose: '#FFE8E7',
          oleander: '#FFCDCC',
          zinnia: '#EFA0A3',
          primula: '#EBEBBF',
          willow: '#B7B15A',
          cornflower: '#C8DBE4',
          iris: '#97B3C2',
        },
        bn: {
          bg: '#FFFAF4',
          cream: '#FFE8E7',
          surface: '#FFFFFF',
          border: '#E9E1D2',
          primary: '#EFA0A3',
          primaryHover: '#E38B8F',
          primarySoft: '#FFE8E7',
          green: '#B7B15A',
          greenSoft: '#EBEBBF',
          amber: '#97B3C2',
          amberSoft: '#C8DBE4',
          ink: '#3A391E',
          muted: '#6F6A40',
        }
      },
      boxShadow: {
        'soft': '0 8px 28px -8px rgba(58, 57, 30, 0.06), 0 2px 6px -1px rgba(58, 57, 30, 0.03)',
        'card-hover': '0 20px 38px -14px rgba(239, 160, 163, 0.22), 0 4px 12px -2px rgba(58, 57, 30, 0.05)',
        'float': '0 18px 42px -10px rgba(58, 57, 30, 0.18)',
      }
    }
  }
};
