import type { Config } from "tailwindcss"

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
      colors: {
        background: "#0F1321",
        foreground: "#F5F5F5",
        accent: {
          DEFAULT: "#F5F5F5",
          foreground: "#F5F5F5",
        },
        popover: {
          DEFAULT: "#23283D",
          foreground: "#F5F5F5",
        },
        card: {
          DEFAULT: "#F5F5F5",
          foreground: "#F5F5F5",
        },
        primary: {
          DEFAULT: "#6D89F9",
          foreground: "#F5F5F5",
        },
        secondary: {
          DEFAULT: "#606B83",
          foreground: "#E8EEF8",
        },
        muted: {
          DEFAULT: "#1A1F2B",
          foreground: "#B2BAC7",
        },
        border: {
          DEFAULT: "#F5F5F5",
        },
        input: {
          DEFAULT: "#F5F5F5",
        },
        destructive: {
          DEFAULT: "#E53E3E",
          foreground: "#F47180",
        },
        positive: {
          DEFAULT: "#38A169",
          foreground: "#48BB78",
        },
        // extended beyond shadcn
        hover: {
          DEFAULT: "#1A1E31",
          secondary: "#1F2437",
          surface1: "#2A2F46",
        },
        text: {
          DEFAULT: "#F5F5F5",
          secondary: "#A9B0D1",
          primary: "#FF7BA7",
          muted: "#606B83",
        },
        chart: {
          1: "#8BA4FF",
          2: "#80E5FF",
          3: "#E6A33C",
          4: "#B366E6",
          5: "#E6668C",
        },
        sidebar: {
          background: "#1A1A1A",
          foreground: "#F5F5F5",
          primary: "#1A73E8",
          "primary-foreground": "#FFFFFF",
          accent: "#292929",
          "accent-foreground": "#F5F5F5",
          border: "#292929",
          ring: "#D6D6D6",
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
