import { createEnv } from "@t3-oss/env-nextjs"
import { vercel } from "@t3-oss/env-nextjs/presets"
import { z } from "zod"

export const env = createEnv({
  extends: [vercel()],
  server: {},
  client: {
    NEXT_PUBLIC_API_PATH: z.string().url(),
    NEXT_PUBLIC_PULSAR_BASE_URL: z.string().url(),
    NEXT_PUBLIC_PULSAR_API_PATH: z.string().url(),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_API_PATH: process.env.NEXT_PUBLIC_API_PATH,
    NEXT_PUBLIC_PULSAR_BASE_URL: process.env.NEXT_PUBLIC_PULSAR_BASE_URL,
    NEXT_PUBLIC_PULSAR_API_PATH: process.env.NEXT_PUBLIC_PULSAR_API_PATH,
  },
  skipValidation: !!process.env.CI || process.env.npm_lifecycle_event === "lint",
})
