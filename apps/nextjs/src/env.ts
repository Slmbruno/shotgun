import { createEnv } from "@t3-oss/env-nextjs"
import { vercel } from "@t3-oss/env-nextjs/presets"
import { z } from "zod"

import { env as authEnv } from "@shotgun/auth/env"

export const env = createEnv({
  extends: [authEnv, vercel()],
  shared: {
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  },
  /**
   * Specify your server-side environment variables schema here.
   * This way you can ensure the app isn't built with invalid env vars.
   */
  server: {},

  /**
   * Specify your client-side environment variables schema here.
   * For them to be exposed to the client, prefix them with `NEXT_PUBLIC_`.
   */
  client: {
    NEXT_PUBLIC_BASE_URL: z.string().url(),
    NEXT_PUBLIC_PULSAR_BASE_URL: z.string().url(),

    NEXT_PUBLIC_API_PATH: z.string().url(),
    NEXT_PUBLIC_PULSAR_API_PATH: z.string().url(),

    NEXT_PUBLIC_DEV_ENV: z.string(),
    NEXT_PUBLIC_ENABLED_PROTOCOLS: z.string(),
    NEXT_PUBLIC_DISABLED_PAGE: z.string(),
  },

  /**
   * Destructure all variables from `process.env` to make sure they aren't tree-shaken away.
   */
  experimental__runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,

    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NEXT_PUBLIC_PULSAR_BASE_URL: process.env.NEXT_PUBLIC_PULSAR_BASE_URL,

    NEXT_PUBLIC_API_PATH: process.env.NEXT_PUBLIC_API_PATH,
    NEXT_PUBLIC_PULSAR_API_PATH: process.env.NEXT_PUBLIC_PULSAR_API_PATH,

    NEXT_PUBLIC_DEV_ENV: process.env.NEXT_PUBLIC_DEV_ENV,
    NEXT_PUBLIC_ENABLED_PROTOCOLS: process.env.NEXT_PUBLIC_ENABLED_PROTOCOLS,
    NEXT_PUBLIC_DISABLED_PAGE: process.env.NEXT_PUBLIC_DISABLED_PAGE,
  },
  skipValidation: !!process.env.CI || process.env.npm_lifecycle_event === "lint",
})
