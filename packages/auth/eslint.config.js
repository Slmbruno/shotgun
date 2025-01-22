import baseConfig, { restrictEnvAccess } from "@shotgun/eslint-config/base"

/** @type {import('typescript-eslint').Config} */
export default [
  {
    ignores: [],
  },
  ...baseConfig,
  ...restrictEnvAccess,
]
