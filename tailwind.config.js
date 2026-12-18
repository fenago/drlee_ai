module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./styles/globals.css",
  ],
  theme: {
    extend: {
      colors: {
        // Brand tokens (values live in app/globals.css and flip with the theme)
        page: 'var(--page)',
        panel: 'var(--panel)',
        plum: 'var(--plum)',
        hi: 'var(--hi)',
        mid: 'var(--mid)',
        low: 'var(--low)',
        rule: 'var(--rule)',
        act: 'var(--act)',
        heart: 'var(--heart)',
        cyan: { DEFAULT: '#61D8FE', light: '#A5E9FF' },
        ink: '#04121B',
        // Older pages use slate, blue and emerald. These put them in the brand colors.
        slate: { 50: '#F6F7FA', 100: '#ECEEF3', 200: '#DCE0E8', 300: '#C3CBD4', 400: '#9FA8B3', 500: '#66707D', 600: '#4A5460', 700: '#333B47', 800: '#1C2330', 900: '#161B22', 950: '#0D1117' },
        blue: { 50: '#EFEEFD', 100: '#E0DEFC', 200: '#C2BEF8', 300: '#A5E9FF', 400: '#61D8FE', 500: '#544AE9', 600: '#544AE9', 700: '#4239C9', 800: '#2B2477', 900: '#1A184C' },
        emerald: { 300: '#A5E9FF', 400: '#61D8FE', 500: '#2FA9D4', 600: '#17799C', 700: '#115E7A' },
        'brand-slate': '#0D1117',
        'brand-blue-deep': '#1A184C',
        'brand-blue': '#544AE9',
        'brand-green': '#61D8FE',
        'brand-yellow': '#FF5CAD',
      },
      backgroundImage: {
        gradient:
          "linear-gradient(60deg, #f79533, #f37055, #ef4e7b, #a166ab, #5073b8, #1098ad, #07b39b, #6fba82)",
        'brand-gradient':
          "linear-gradient(120deg, #0D1117 0%, #1A184C 35%, #544AE9 65%, #61D8FE 100%)",
        'brand-gradient-dark':
          "linear-gradient(135deg, #0D1117 0%, #161B22 50%, #0D1117 100%)",
      },
      animation: {
        opacity: "opacity 0.25s ease-in-out",
        appearFromRight: "appearFromRight 300ms ease-in-out",
        wiggle: "wiggle 1.5s ease-in-out infinite",
        popup: "popup 0.25s ease-in-out",
        shimmer: "shimmer 3s ease-out infinite alternate",
        'gradient-x': 'gradient-x 15s ease infinite',
        'gradient-y': 'gradient-y 15s ease infinite',
        'gradient-xy': 'gradient-xy 15s ease infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.5s ease-out',
        'fade-in': 'fade-in 0.5s ease-out',
      },
      keyframes: {
        opacity: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        appearFromRight: {
          "0%": { opacity: 0.3, transform: "translate(15%, 0px);" },
          "100%": { opacity: 1, transform: "translate(0);" },
        },
        wiggle: {
          "0%, 20%, 80%, 100%": {
            transform: "rotate(0deg)",
          },
          "30%, 60%": {
            transform: "rotate(-2deg)",
          },
          "40%, 70%": {
            transform: "rotate(2deg)",
          },
          "45%": {
            transform: "rotate(-4deg)",
          },
          "55%": {
            transform: "rotate(4deg)",
          },
        },
        popup: {
          "0%": { transform: "scale(0.8)", opacity: 0.8 },
          "50%": { transform: "scale(1.1)", opacity: 1 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        shimmer: {
          "0%": { backgroundPosition: "0 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        'gradient-y': {
          '0%, 100%': {
            'background-size': '400% 400%',
            'background-position': 'center top'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'center center'
          }
        },
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          }
        },
        'gradient-xy': {
          '0%, 100%': {
            'background-size': '400% 400%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' }
        },
        'pulse-glow': {
          '0%, 100%': {
            opacity: '1',
            'box-shadow': '0 0 20px rgba(59, 130, 246, 0.5)'
          },
          '50%': {
            opacity: '0.8',
            'box-shadow': '0 0 40px rgba(59, 130, 246, 0.8)'
          }
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    // Light & dark themes are added by default (it switches automatically based on OS settings)
    // You can add another theme among the list of 30+
    // Add "data-theme='theme_name" to any HTML tag to enable the 'theme_name' theme.
    // https://daisyui.com/
    themes: ["light", "dark"],
  },
};
