import type { Config } from "tailwindcss"

import base from "./base"

export default {
  content: base.content,
  presets: [base],
  theme: {
    extend: {
      fontSize: {
        xxs: "10px",
      },
      spacing: {
        header: "52px",
        "mobile-header": "56px",
        container: "1600px",
        sidebar: "240px",
      },
      keyframes: {
        "wave-motion": {
          "0%, 100%": { opacity: "0.1" },
          "50%": { opacity: "0.3" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "barber-pole-spin": {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "12px 0" },
        },
        sparkler: {
          to: {
            opacity: "0",
            transform: "rotate(var(--rotation)) translate(0, calc(var(--travel) * 1px))",
          },
        },
      },
      animation: {
        wave: "2s linear infinite wave-motion",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      backgroundImage: {
        "gradient-radial":
          "radial-gradient(var(--primary) 10%, var(--background) 0%, var(--primary) 2%, var(--background) 100%)",
      },
    },
  },
} satisfies Config
