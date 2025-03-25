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
        header: "64px",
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
        accent: {
          DEFAULT: "#606B83",
          foreground: "#A9B0D1",
        },
        popover: {
          DEFAULT: "#0F1321",
          foreground: "#ECEFF6",
        },
        primary: {
          DEFAULT: "#5C7CED",
          light: "#D9FBCD",
          dark: "#94C284",
          hover: "#A6F48B",
          focus: "#EA1A5F",
          foreground: "#ECEFF6",
        },
        foreground: {
          DEFAULT: "#ECEFF6",
        },
        muted: { foreground: "#A1A1AA" },
        background: {
          DEFAULT: "#0F1321",
          surface: "#181A27",
          surface1: "#25293D",
          surface2: "#2D3247",
          surface3: "#353B52",
        },
        hover: {
          DEFAULT: "#1A1E31",
          secondary: "#1F2437",
          surface1: "#2A2F46",
        },
        border: {
          DEFAULT: "#3C435D",
          secondary: "#2D3247",
          background: "#21263D",
        },
        text: {
          DEFAULT: "#ECEFF6",
          secondary: "#A9B0D1",
          primary: "#FF7BA7",
          muted: "#606B83",
        },
        destructive: {
          light: "#F98E93",
          DEFAULT: "#FA4D56",
          dark: "#7D262B",
          hover: "#F73B45",
          focus: "#E32730",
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
