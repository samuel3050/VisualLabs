import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#ffffff",
        "bg-soft": "#f8f8f8",
        "bg-warm": "#faf8f5",
        "bg-cream": "#f5f0e8",
        gold: "#c8a96e",
        "gold-light": "#d4b97e",
        "gold-dark": "#a88a4e",
        surface: "#ffffff",
        "surface-2": "#f5f5f5",
        border: "#e8e8e8",
        "border-dark": "#d0d0d0",
        muted: "#888888",
        ink: "#111111",
        "ink-soft": "#444444",
        announcement: "#1a1a1a",
        charcoal: "#0d0d0d",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.25s ease-in-out",
        "slide-in": "slideIn 0.35s cubic-bezier(0.4,0,0.2,1)",
        "slide-down": "slideDown 0.2s ease-out",
        "marquee": "marquee 35s linear infinite",
        "fade-up": "fadeUp 0.7s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
