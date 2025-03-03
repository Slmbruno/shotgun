import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const env = createEnv({
  clientPrefix: "EXPO_PUBLIC_",
  server: {},
  client: {
    EXPO_PUBLIC_API_PATH: z.string().url(),
    EXPO_PUBLIC_SPOT_API_PATH: z.string().url(),
    EXPO_PUBLIC_DEV_ENV: z.string().optional(),
    EXPO_PUBLIC_DISABLED_PAGE: z.string().optional(),
    EXPO_PUBLIC_ENABLED_PROTOCOLS: z.string(),
    EXPO_PUBLIC_PULSAR_API_PATH: z.string().url(),
    EXPO_PUBLIC_PULSAR_BASE_URL: z.string().url(),
  },
  runtimeEnv: process.env,
  skipValidation: !!process.env.CI || process.env.npm_lifecycle_event === "lint",
})
