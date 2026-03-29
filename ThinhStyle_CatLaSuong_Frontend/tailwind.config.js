import tailwindAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        black: "#000000",
        orange: "#FF9900",
        white: "#FFFFFF",
      },
    },
  },
  plugins: [tailwindAnimate],
};
