/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        figtree: ["Figtree", "sans-serif"],
      },
      colors: {
        primary: "#C2A349", // Dark Blue
        secondary: "#113564", // Yellow
        background: "#FFFFFF", // Light Gray
        text: "#333333", // Dark Gray for text
        accent: "#C2A349", // Accent color (optional)
        white: "#FFFFFF", // white color
        sec_bg: "#EFF5FF", // Background color for specific section
        line_color: "#7487c3", // Border color
      },
      screens: {
        sm: "575px", // Small devices
        md: "768px", // Medium devices
        lg: "1024px", // Large devices
        xl: "1280px", // Extra large devices
        "2xl": "1536px", // 2X large devices
      },
      backdropBlur: {
      xs: '2px',
    },
    },
  },
  plugins: [
    require('tailwindcss-rtl'),  // Adding RTL support
  ],
};
