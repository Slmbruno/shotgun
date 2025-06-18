import { createEnv } from "@t3-oss/env-nextjs"
import { vercel } from "@t3-oss/env-nextjs/presets"
import { z } from "zod"

export const env = createEnv({
  extends: [vercel()],
  shared: { NODE_ENV: z.enum(["development", "production", "test"]).default("development") },
  server: {
    AUTH_USERNAME: z.string(),
    AUTH_PASSWORD: z.string(),
  },
  client: {
    // API paths
    NEXT_PUBLIC_API_URL: z.string().url(),

    NEXT_PUBLIC_ALPHA_CODE: z.string(),

    NEXT_PUBLIC_APP_URL: z.string().url(),
    NEXT_PUBLIC_LANDING_URL: z.string().url(),

    // Auth0
    NEXT_PUBLIC_AUTH0_DOMAIN: z.string(),
    NEXT_PUBLIC_AUTH0_CLIENT_ID: z.string(),
    NEXT_PUBLIC_AUTH0_AUDIENCE: z.string().url(),
  },
  experimental__runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,

    NEXT_PUBLIC_ALPHA_CODE: process.env.NEXT_PUBLIC_ALPHA_CODE,

    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_LANDING_URL: process.env.NEXT_PUBLIC_LANDING_URL,

    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_AUTH0_DOMAIN: process.env.NEXT_PUBLIC_AUTH0_DOMAIN,
    NEXT_PUBLIC_AUTH0_AUDIENCE: process.env.NEXT_PUBLIC_AUTH0_AUDIENCE,
    NEXT_PUBLIC_AUTH0_CLIENT_ID: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
  },
  skipValidation: !!process.env.CI || process.env.npm_lifecycle_event === "lint",
})
