import type { Config } from "tailwindcss"
import animate from "tailwindcss-animate"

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
      backgroundImage: {
        "gradient-radial":
          "radial-gradient(var(--primary) 10%, var(--background) 0%, var(--primary) 2%, var(--background) 100%)",
      },
    },
  },
  plugins: [animate],
} satisfies Config
