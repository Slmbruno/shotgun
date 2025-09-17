import { fileURLToPath } from "url"
import type { NextConfig } from "next"
import createJiti from "jiti"

// Import env files to validate at build time. Use jiti so we can load .ts files in here.
createJiti(fileURLToPath(import.meta.url))("./src/env")

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /** Enables hot reloading for local packages without a build step */
  transpilePackages: [
    "@shotgun/constants",
    "@shotgun/types",
    "@shotgun/ui",
    "@shotgun/utils",
    "@shotgun/hooks",
  ],

  /** We already do linting and typechecking as separate tasks in CI */
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  compiler: {
    removeConsole: false, // process.env.NODE_ENV !== "development",
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    })

    // Add Solana dependencies to webpack externals for Privy
    config.externals = config.externals || {}
    config.externals["@solana/web3.js"] = "commonjs @solana/web3.js"
    config.externals["@solana/spl-token"] = "commonjs @solana/spl-token"
    config.externals["@solana/kit"] = "commonjs @solana/kit"

    return config
  },
}

export default nextConfig
// export default withPWA({
//   dest: "public",
//   disable: process.env.NODE_ENV === "development",
//   skipWaiting: true,
//   ...nextConfig,
// })
