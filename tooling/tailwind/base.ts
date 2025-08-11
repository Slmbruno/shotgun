import type { Config } from "tailwindcss"

export default {
  darkMode: "class",
  content: ["src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: {
          DEFAULT: "var(--foreground)",
          secondary: "var(--foreground-secondary)",
          tertiary: "var(--foreground-tertiary)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          foreground: "var(--primary-foreground)",
          green: "var(--primary-green)",
          red: "var(--primary-red)",
          yellow: "var(--primary-yellow)",
          orange: "var(--primary-orange)",
          lightblue: "var(--primary-lightblue)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
          popover: "var(--accent-popover)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
          hover: "var(--destructive-hover)",
        },
        border: {
          DEFAULT: "var(--border)",
          secondary: "var(--border-secondary)",
          subtle: "var(--border-subtle)",
        },
        stroke: {
          DEFAULT: "var(--stroke)",
          secondary: "var(--stroke-secondary)",
        },
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          1: "var(--chart-1)",
          2: "var(--chart-2)",
          3: "var(--chart-3)",
          4: "var(--chart-4)",
          5: "var(--chart-5)",
          up: "var(--chart-up)",
          red: "var(--chart-red)",
          fill: {
            primary: "var(--chart-fill-primary)",
            secondary: "var(--chart-fill-secondary)",
          },
        },
        chartprimary: {
          1: "var(--chartprimary-1)",
          2: "var(--chartprimary-2)",
          3: "var(--chartprimary-3)",
          4: "var(--chartprimary-4)",
          5: "var(--chartprimary-5)",
        },
        sidebar: {
          background: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        positive: {
          DEFAULT: "var(--positive)",
          hover: "var(--positive-hover)",
          foreground: "var(--positive-foreground)",
        },
        alert: {
          DEFAULT: "var(--alert)",
          foreground: "var(--alert-foreground)",
        },
      },
    },
  },
} satisfies Config
