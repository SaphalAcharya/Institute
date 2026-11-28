/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#f7f3ed",
        ink: "#292520",
        cocoa: "#6b4935",
        caramel: "#b87545",
        sage: "#66745e"
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Playfair Display", "serif"]
      },
      boxShadow: { soft: "0 18px 50px rgba(67, 48, 34, .08)" }
    }
  },
  plugins: []
};
