import { z } from "zod"

// Server-side environment variables (not exposed to client)
const serverSchema = z.object({
  // No server-only variables for Expo app currently
})

// Client-side environment variables (exposed to app)
const clientSchema = z.object({
  EXPO_PUBLIC_API_PATH: z.string().url(),
  EXPO_PUBLIC_SPOT_API_PATH: z.string().url(),
  EXPO_PUBLIC_DEV_ENV: z.string().optional(),
  EXPO_PUBLIC_DISABLED_PAGE: z.string().optional(),
  EXPO_PUBLIC_ENABLED_PROTOCOLS: z.string(),
  EXPO_PUBLIC_PULSAR_API_PATH: z.string().url().optional(),
  EXPO_PUBLIC_PULSAR_BASE_URL: z.string().url().optional(),
  EXPO_PUBLIC_CURRENCY_API_URL: z.string().url().optional(),
})

const SERVER_VARS = {
  // No server-only variables for Expo app currently
}

// Client variables (available in the app, prefixed with EXPO_PUBLIC_)
const CLIENT_VARS = {
  EXPO_PUBLIC_API_PATH: process.env.EXPO_PUBLIC_API_PATH,
  EXPO_PUBLIC_SPOT_API_PATH: process.env.EXPO_PUBLIC_SPOT_API_PATH,
  EXPO_PUBLIC_DEV_ENV: process.env.EXPO_PUBLIC_DEV_ENV,
  EXPO_PUBLIC_DISABLED_PAGE: process.env.EXPO_PUBLIC_DISABLED_PAGE,
  EXPO_PUBLIC_ENABLED_PROTOCOLS: process.env.EXPO_PUBLIC_ENABLED_PROTOCOLS,
  EXPO_PUBLIC_PULSAR_API_PATH: process.env.EXPO_PUBLIC_PULSAR_API_PATH,
  EXPO_PUBLIC_PULSAR_BASE_URL: process.env.EXPO_PUBLIC_PULSAR_BASE_URL,
  EXPO_PUBLIC_CURRENCY_API_URL: process.env.EXPO_PUBLIC_CURRENCY_API_URL,
}

// Shared environment variables
const sharedSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
})

// Create the validated environment object
const createEnv = () => {
  const skipValidation = !!process.env.CI || process.env.npm_lifecycle_event === "lint"

  // Shared variables (available everywhere)
  const shared = skipValidation
    ? { NODE_ENV: process.env.NODE_ENV }
    : sharedSchema.parse({
        NODE_ENV: process.env.NODE_ENV,
      })

  // Server-only variables (empty for Expo app)
  const server = skipValidation
    ? (SERVER_VARS as z.infer<typeof serverSchema>)
    : serverSchema.parse(SERVER_VARS)

  const client = skipValidation
    ? (CLIENT_VARS as z.infer<typeof clientSchema>)
    : clientSchema.parse(CLIENT_VARS)

  return { ...shared, ...server, ...client }
}

// Create a proxy that warns when accessing server vars (none for Expo currently)
const createEnvProxy = (env: ReturnType<typeof createEnv>) => {
  return new Proxy(env, {
    get(target, prop) {
      const key = prop as string

      // Server-only variables (none for Expo app currently)
      const serverOnlyVars: string[] = []

      if (serverOnlyVars.includes(key)) {
        throw new Error(
          `❌ You are trying to access a server-side environment variable (${key}) in a client-side context. ` +
            `This is not allowed as it would expose sensitive data. ` +
            `Server-side environment variables are only available during build time.`
        )
      }

      return target[key as keyof typeof target]
    },
  })
}

export const env = createEnvProxy(createEnv())
