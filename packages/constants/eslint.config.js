import baseConfig, { restrictEnvAccess } from "@shotgun/eslint-config/base"
import reactConfig from "@shotgun/eslint-config/react"

/** @type {import('typescript-eslint').Config} */
export default [
  {
    ignores: ["dist/**"],
  },
  ...baseConfig,
  ...reactConfig,
  ...restrictEnvAccess,
]
