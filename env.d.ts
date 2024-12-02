declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_BASE_URL: string
      NEXT_PUBLIC_API_PATH: string
      NEXT_PUBLIC_PULSAR_API_PATH: string
      NEXT_PUBLIC_ENABLED_PROTOCOLS: string
      NEXT_PUBLIC_DISABLED_FEATURE: string
    }
  }
}

export {}
