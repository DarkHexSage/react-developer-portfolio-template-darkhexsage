module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces Variable"', "Georgia", "serif"],
        sans: ['"Manrope Variable"', "system-ui", "sans-serif"],
      },
      colors: {
        // Purple team palette: red light + blue light meeting in violet
        abyss: "#120E24",
        dusk: "#1C1636",
        ink: "#EDEAF7",
        mist: "#A9A3C2",
        rose: "#FF5C7A",
        tide: "#4CC9F0",
        iris: "#9B7BFF",
      },
      maxWidth: {
        prose: "68ch",
      },
    },
  },
  plugins: [],
};
