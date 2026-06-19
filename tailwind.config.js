/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./client/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#7c3aed", foreground: "#ffffff" },
        secondary: { DEFAULT: "#f59e0b", foreground: "#000000" },
        border: "hsl(214.3 31.8% 91.4%)",
      },
      animation: {
        "slide-in": "slideIn 0.3s ease-out",
        "fade-in": "fadeIn 0.2s ease-out",
      },
      keyframes: {
        slideIn: { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(0)" } },
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
      },
    },
  },
  plugins: [],
};
