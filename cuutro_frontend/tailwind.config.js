/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#6596FD",
        accent: "#FEE469",
        white: "#FFFFFF",
        coolWhite: "#FAFBFF",
        mistGray: "#EFF0F2",
        ink: "#0B121C",
      },
    },
  },
  plugins: [],
}