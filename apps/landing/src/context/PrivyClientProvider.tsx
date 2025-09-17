"use client"

import React from "react"
import { PrivyProvider } from "@privy-io/react-auth"
import { toSolanaWalletConnectors } from "@privy-io/react-auth/solana"

import { env } from "~/env"

const solanaConnectors = toSolanaWalletConnectors({
  shouldAutoConnect: true,
})

const PrivyClientProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <PrivyProvider
      appId={env.NEXT_PUBLIC_PRIVY_APP_ID}
      config={{
        loginMethods: ["wallet"],
        appearance: {
          theme: "dark",
          accentColor: "#9ee547",
          logo: "/Shotgun.Fun_Logo.svg",
          walletChainType: "solana-only",
          walletList: ["phantom"],
        },
        externalWallets: {
          solana: {
            connectors: solanaConnectors,
          },
        },
      }}
    >
      {children}
    </PrivyProvider>
  )
}

export default PrivyClientProvider
