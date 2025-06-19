import baseConfig, { restrictEnvAccess } from "@shotgun/eslint-config/base"
import nextjsConfig from "@shotgun/eslint-config/nextjs"
import reactConfig from "@shotgun/eslint-config/react"

/** @type {import('typescript-eslint').Config} */
export default [
  {
    ignores: [".next/**", "public/static/**"],
  },
  ...baseConfig,
  ...reactConfig,
  ...nextjsConfig,
  ...restrictEnvAccess,
]
