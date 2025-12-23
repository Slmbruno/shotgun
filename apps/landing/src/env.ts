import { z } from "zod"

// Server-side environment variables (not exposed to client)
const serverSchema = z.object({
  AUTH_USERNAME: z.string(),
  AUTH_PASSWORD: z.string(),
})

// Client-side environment variables (exposed to browser)
const clientSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_ALPHA_CODE: z.string(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_LANDING_URL: z.string().url(),
  NEXT_PUBLIC_AUTH0_DOMAIN: z.string(),
  NEXT_PUBLIC_AUTH0_CLIENT_ID: z.string(),
  NEXT_PUBLIC_AUTH0_AUDIENCE: z.string().url(),
  NEXT_PUBLIC_PRIVY_APP_ID: z.string().optional(),
})

const SERVER_VARS = {
  AUTH_USERNAME: process.env.AUTH_USERNAME,
  AUTH_PASSWORD: process.env.AUTH_PASSWORD,
}

// Client variables (available on both server and client, but prefixed with NEXT_PUBLIC_)
const CLIENT_VARS = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_ALPHA_CODE: process.env.NEXT_PUBLIC_ALPHA_CODE,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_LANDING_URL: process.env.NEXT_PUBLIC_LANDING_URL,
  NEXT_PUBLIC_AUTH0_DOMAIN: process.env.NEXT_PUBLIC_AUTH0_DOMAIN,
  NEXT_PUBLIC_AUTH0_CLIENT_ID: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
  NEXT_PUBLIC_AUTH0_AUDIENCE: process.env.NEXT_PUBLIC_AUTH0_AUDIENCE,
  NEXT_PUBLIC_PRIVY_APP_ID: process.env.NEXT_PUBLIC_PRIVY_APP_ID,
}

// Shared environment variables
const sharedSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
})

// Create the validated environment object
const createEnv = () => {
  const isServer = typeof window === "undefined"
  const skipValidation = !!process.env.CI || process.env.npm_lifecycle_event === "lint"

  // Shared variables (available on both server and client)
  const shared = skipValidation
    ? { NODE_ENV: process.env.NODE_ENV }
    : sharedSchema.parse({
        NODE_ENV: process.env.NODE_ENV,
      })

  // Server-only variables
  let server = {} as z.infer<typeof serverSchema>

  if (isServer) {
    server = skipValidation
      ? (SERVER_VARS as z.infer<typeof serverSchema>)
      : serverSchema.parse(SERVER_VARS)
  }

  const client = skipValidation
    ? (CLIENT_VARS as z.infer<typeof clientSchema>)
    : clientSchema.parse(CLIENT_VARS)

  return { ...shared, ...server, ...client }
}

// Create a proxy that warns when accessing server vars on client
const createEnvProxy = (env: ReturnType<typeof createEnv>) => {
  return new Proxy(env, {
    get(target, prop) {
      const isServer = typeof window === "undefined"
      const key = prop as string

      // Server-only variables
      const serverOnlyVars = ["AUTH_USERNAME", "AUTH_PASSWORD"]

      if (!isServer && serverOnlyVars.includes(key)) {
        throw new Error(
          `❌ You are trying to access a server-side environment variable (${key}) on the client-side. ` +
            `This is not allowed as it would expose sensitive data to the browser. ` +
            `Server-side environment variables are only available during server-side rendering.`
        )
      }

      return target[key as keyof typeof target]
    },
  })
}

export const env = createEnvProxy(createEnv())
