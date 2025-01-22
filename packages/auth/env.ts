import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "production"]).optional(),
  },
  /**
   * Specify your server-side environment variables schema here.
   * This way you can ensure the app isn't built with invalid env vars.
   */
  client: {
    NEXT_PUBLIC_BASE_URL: z.string().url(),
    NEXT_PUBLIC_PULSAR_BASE_URL: z.string().url(),

    NEXT_PUBLIC_API_PATH: z.string().url(),
    NEXT_PUBLIC_PULSAR_API_PATH: z.string().url(),
  },
  /**
   * Specify your client-side environment variables schema here.
   * For them to be exposed to the client, prefix them with `NEXT_PUBLIC_`.
   */
  experimental__runtimeEnv: {
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NEXT_PUBLIC_PULSAR_BASE_URL: process.env.NEXT_PUBLIC_PULSAR_BASE_URL,

    NEXT_PUBLIC_API_PATH: process.env.NEXT_PUBLIC_API_PATH,
    NEXT_PUBLIC_PULSAR_API_PATH: process.env.NEXT_PUBLIC_PULSAR_API_PATH,
  },
  skipValidation: !!process.env.CI || process.env.npm_lifecycle_event === "lint",
})
