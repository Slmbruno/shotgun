import type { Config } from "tailwindcss"
import { fontFamily } from "tailwindcss/defaultTheme"

export default {
  darkMode: ["class"],
  content: ["src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        xxs: "10px",
      },
      spacing: {
        header: "52px",
        "mobile-header": "56px",
        container: "1330px",
        sidebar: "240px",
      },
      theme: {
        extend: {
          fontFamily: {
            sans: ["var(--font-geist-sans)", ...fontFamily.sans],
            mono: ["var(--font-geist-mono)", ...fontFamily.mono],
          },
        },
      },
      colors: {
        background: "#0F1321",
        foreground: "#ECEFF6",
        accent: {
          DEFAULT: "#606B83",
          foreground: "#A9B0D1",
        },
        popover: {
          DEFAULT: "#23283D",
          foreground: "#ECEFF6",
        },
        card: {
          DEFAULT: "",
          foreground: "",
        },
        primary: {
          DEFAULT: "#9BAFFE",
          foreground: "#ECEFF6",
        },
        secondary: {
          DEFAULT: "",
          foreground: "",
        },
        muted: {
          DEFAULT: "",
          foreground: "#B2BAC7",
        },
        border: {
          DEFAULT: "#3C435D",
        },
        input: {
          DEFAULT: "",
        },
        destructive: {
          DEFAULT: "#331F2D",
          foreground: "#F47180",
        },

        // extended beyond shadcn
        hover: {
          DEFAULT: "#1A1E31",
          secondary: "#1F2437",
          surface1: "#2A2F46",
        },
        text: {
          DEFAULT: "#ECEFF6",
          secondary: "#A9B0D1",
          primary: "#FF7BA7",
          muted: "#606B83",
        },
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
} satisfies Config
