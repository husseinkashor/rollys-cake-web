/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        arabic: ["Tajawal", "system-ui", "sans-serif"],
        display: ["Playfair Display", "Georgia", "serif"],
      },
      colors: {
        blush: {
          50: "#fff7f9",
          100: "#ffe9ef",
          200: "#f7c8d8",
          300: "#ee9fba",
          500: "#cf5f89",
        },
        cream: "#fff8ee",
        cocoa: "#5b3f35",
        caramel: "#b8874b",
        gold: "#d6aa52",
        sage: "#8aa68d",
      },
      boxShadow: {
        soft: "0 18px 45px rgba(91, 63, 53, 0.12)",
        lift: "0 10px 26px rgba(91, 63, 53, 0.16)",
      },
      animation: {
        "fade-up": "fadeUp 0.65s ease both",
        "soft-float": "softFloat 5s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        softFloat: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};
