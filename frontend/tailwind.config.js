/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      colors: {
        midnight: {
          950: "#050816",
          900: "#090E24",
          800: "#101836",
          700: "#1A254D",
        },
        ivory: {
          50: "#FAF8F5",
          100: "#F3EFE8",
          200: "#E8E1D5",
        },
      },
      boxShadow: {
        aurora: "0 0 40px -10px rgba(139, 92, 246, 0.38), 0 0 25px -8px rgba(20, 184, 166, 0.25)",
        gold: "0 0 30px -8px rgba(245, 158, 11, 0.45)",
      },
    },
  },
  plugins: [],
};
