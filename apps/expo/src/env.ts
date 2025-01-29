import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const env = createEnv({
  clientPrefix: "EXPO_PUBLIC_",
  /**
   * Specify your server-side environment variables schema here.
   * This way you can ensure the app isn't built with invalid env vars.
   */
  server: {},

  /**
   * Specify your client-side environment variables schema here.
   * For them to be exposed to the client, prefix them with `EXPO_PUBLIC_`.
   */
  client: {
    EXPO_PUBLIC_PULSAR_BASE_URL: z.string().url(),

    EXPO_PUBLIC_API_PATH: z.string().url(),
    EXPO_PUBLIC_PULSAR_API_PATH: z.string().url(),

    EXPO_PUBLIC_DEV_ENV: z.string(),
    EXPO_PUBLIC_ENABLED_PROTOCOLS: z.string(),
    EXPO_PUBLIC_DISABLED_PAGE: z.string(),
  },
  runtimeEnv: process.env,
  skipValidation: !!process.env.CI || process.env.npm_lifecycle_event === "lint",
})
