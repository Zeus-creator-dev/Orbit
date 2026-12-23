/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens from PRD §11
        background: "#F6F5F0",
        primary: "#A6B49D",
        text: "#242923"
      },
      fontFamily: {
        sans: ["Inter", "Geist", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
}