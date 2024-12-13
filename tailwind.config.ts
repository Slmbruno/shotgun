import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // fontSize: {
      //   xxs: ["9px", "14px"],
      //   xs: ["11px", "16px"],
      //   sm: ["13px", "20px"],
      // },
      spacing: {
        header: "52px",
        "mobile-header": "48px",
        container: "1330px",
        sidebar: "240px",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)"],
        mono: ["var(--font-geist-mono)"],
      },
      colors: {
        accent: {
          DEFAULT: "#C4FFAF",
          light: "#D9FBCD",
          dark: "#94C284",
          hover: "#A6F48B",
          focus: "#EA1A5F",
        },
        primary: {
          DEFAULT: "#5C7CED",
          light: "#D9FBCD",
          dark: "#94C284",
          hover: "#A6F48B",
          focus: "#EA1A5F",
        },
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
  plugins: [require("tailwindcss-animate")],
}

export default config
