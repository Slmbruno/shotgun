import { createEnv } from "@t3-oss/env-nextjs"
import { vercel } from "@t3-oss/env-nextjs/presets"
import { z } from "zod"

export const env = createEnv({
  extends: [vercel()],
  shared: { NODE_ENV: z.enum(["development", "production", "test"]).default("development") },
  server: {
    AUTH_USERNAME: z.string(),
    AUTH_PASSWORD: z.string(),
    REQUIRE_AUTH: z.string(),
  },
  client: {
    // Pulsar
    NEXT_PUBLIC_PULSAR_BASE_URL: z.string().url(),
    NEXT_PUBLIC_PULSAR_API_URL: z.string().url(),
    NEXT_PUBLIC_PULSAR_AUTH_TOKEN: z.string().optional(),

    // Ably
    NEXT_PUBLIC_ABLY_API_KEY: z.string(),

    // API paths
    NEXT_PUBLIC_API_URL: z.string().url(),
    NEXT_PUBLIC_SPOT_API_PATH: z.string(),
    NEXT_PUBLIC_PERPS_API_PATH: z.string(),
    NEXT_PUBLIC_SOLANA_API_PATH: z.string(),
    NEXT_PUBLIC_EXECUTION_API_PATH: z.string(),
    NEXT_PUBLIC_TRENCHES_API_PATH: z.string(),

    // Websocket
    NEXT_PUBLIC_WS_URL: z.string().url(),

    NEXT_PUBLIC_APP_URL: z.string().url(),
    NEXT_PUBLIC_LANDING_URL: z.string().url(),

    NEXT_PUBLIC_FUN_KEY: z.string(),

    // Auth0
    NEXT_PUBLIC_AUTH0_DOMAIN: z.string(),
    NEXT_PUBLIC_AUTH0_CLIENT_ID: z.string(),
    NEXT_PUBLIC_AUTH0_AUDIENCE: z.string().url(),

    // Feature flags
    NEXT_PUBLIC_ENABLED_PROTOCOLS: z.string(),
    NEXT_PUBLIC_DEV_ENV: z.string().optional(),
    NEXT_PUBLIC_QA_TESTING: z.string().optional(),
    NEXT_PUBLIC_DISABLED_PAGE: z.string().optional(),

    NEXT_PUBLIC_SOLANA_RPC_URL: z.string(),
  },
  experimental__runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,

    NEXT_PUBLIC_PULSAR_BASE_URL: process.env.NEXT_PUBLIC_PULSAR_BASE_URL,
    NEXT_PUBLIC_PULSAR_API_URL: process.env.NEXT_PUBLIC_PULSAR_API_URL,
    NEXT_PUBLIC_PULSAR_AUTH_TOKEN: process.env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN,

    NEXT_PUBLIC_ABLY_API_KEY: process.env.NEXT_PUBLIC_ABLY_API_KEY,

    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SPOT_API_PATH: process.env.NEXT_PUBLIC_SPOT_API_PATH,
    NEXT_PUBLIC_PERPS_API_PATH: process.env.NEXT_PUBLIC_PERPS_API_PATH,
    NEXT_PUBLIC_SOLANA_API_PATH: process.env.NEXT_PUBLIC_SOLANA_API_PATH,
    NEXT_PUBLIC_EXECUTION_API_PATH: process.env.NEXT_PUBLIC_EXECUTION_API_PATH,
    NEXT_PUBLIC_TRENCHES_API_PATH: process.env.NEXT_PUBLIC_TRENCHES_API_PATH,

    NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL,

    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_LANDING_URL: process.env.NEXT_PUBLIC_LANDING_URL,

    NEXT_PUBLIC_AUTH0_DOMAIN: process.env.NEXT_PUBLIC_AUTH0_DOMAIN,
    NEXT_PUBLIC_AUTH0_AUDIENCE: process.env.NEXT_PUBLIC_AUTH0_AUDIENCE,
    NEXT_PUBLIC_AUTH0_CLIENT_ID: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID,

    NEXT_PUBLIC_DEV_ENV: process.env.NEXT_PUBLIC_DEV_ENV,
    NEXT_PUBLIC_QA_TESTING: process.env.NEXT_PUBLIC_QA_TESTING,
    NEXT_PUBLIC_DISABLED_PAGE: process.env.NEXT_PUBLIC_DISABLED_PAGE,
    NEXT_PUBLIC_ENABLED_PROTOCOLS: process.env.NEXT_PUBLIC_ENABLED_PROTOCOLS,

    NEXT_PUBLIC_FUN_KEY: process.env.NEXT_PUBLIC_FUN_KEY,

    NEXT_PUBLIC_SOLANA_RPC_URL: process.env.NEXT_PUBLIC_SOLANA_RPC_URL,
  },
  skipValidation: !!process.env.CI || process.env.npm_lifecycle_event === "lint",
})
