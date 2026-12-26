import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      screens: {
        sm: "575px", // Small devices
        md: "768px", // Medium devices
        lg: "1024px", // Large devices
        xl: "1280px", // Extra large devices
        "2xl": "1536px", // 2X large devices
      },
      animation: {
        msgIn: "msgIn 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)",
        bounce: "bounce 1.4s infinite ease-in-out",
        wave: "wave 1s ease-in-out infinite",
        slideUp: "slideUp 0.3s cubic-bezier(0.34, 1.3, 0.64, 1)",
        spin: "spin 0.9s linear infinite",
        aiHighlightPulse: "aiHighlightPulse 1.8s ease-in-out infinite",
        pulseMic: "pulseMic 1.5s infinite",
        statusPulse: "statusPulse 2.5s ease-in-out infinite",
      },
      keyframes: {
        msgIn: {
          from: { opacity: "0", transform: "translateY(10px) scale(0.97)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        bounce: {
          "0%, 80%, 100%": { transform: "scale(0)", opacity: "0.3" },
          "40%": { transform: "scale(1)", opacity: "1" },
        },
        wave: {
          "0%, 100%": { height: "4px", opacity: "0.35" },
          "50%": { height: "22px", opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(28px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        spin: {
          to: { transform: "rotate(360deg)" },
        },
        aiHighlightPulse: {
          "0%, 100%": {
            boxShadow:
              "0 0 18px 4px rgba(245, 166, 35, 0.35), 0 0 40px 8px rgba(245, 166, 35, 0.12)",
          },
          "50%": {
            boxShadow:
              "0 0 24px 6px rgba(245, 166, 35, 0.5), 0 0 50px 12px rgba(245, 166, 35, 0.18)",
          },
        },
        pulseMic: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(255, 71, 87, 0.5)" },
          "50%": { boxShadow: "0 0 0 10px rgba(255, 71, 87, 0)" },
        },
        statusPulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-rtl'),  // Adding RTL support
  ],
} satisfies Config;
