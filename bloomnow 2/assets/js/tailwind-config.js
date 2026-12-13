tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['Inter', 'ui-monospace', 'monospace'],
      },
      colors: {
        bn: {
          bg: '#FFFFFF',
          cream: '#F5F5F5',
          surface: '#FFFFFF',
          border: '#E4E4E4',
          primary: '#000000',
          primaryHover: '#333333',
          primarySoft: '#F5F5F5',
          green: '#000000',
          greenSoft: '#EFEFEF',
          amber: '#555555',
          amberSoft: '#F5F5F5',
          ink: '#000000',
          muted: '#6B6B6B',
        }
      },
      boxShadow: {
        'soft': '0 8px 28px -8px rgba(35, 31, 29, 0.06), 0 2px 6px -1px rgba(35, 31, 29, 0.03)',
        'card-hover': '0 20px 38px -14px rgba(35, 31, 29, 0.13), 0 4px 12px -2px rgba(35, 31, 29, 0.05)',
        'float': '0 18px 42px -10px rgba(35, 31, 29, 0.22)',
      }
    }
  }
};
