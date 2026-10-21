/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: "#0a0a0f",
          bgSubtle: "#12121a",
          fg: "#e8e8f0",
          muted: "#6b6b80",
          card: "#16161f",
          border: "#2a2a3a",
        },
        accent: {
          primary: "#00d4aa",
          dim: "rgba(0, 212, 170, 0.15)",
        },
        danger: "#ff4757",
        warning: "#ffa502",
        success: "#00d4aa",
      },
      animation: {
        fadeIn: "fadeIn 300ms ease-out forwards",
        fadeUp: "fadeUp 300ms ease-out forwards",
        cardHover: "cardHover 200ms ease-out",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0, transform: "translateY(8px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        fadeUp: {
          from: { opacity: 0, transform: "translateY(16px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        cardHover: {
          transform: "translateY(-4px)",
        },
      },
    },
  },
  plugins: [],
};