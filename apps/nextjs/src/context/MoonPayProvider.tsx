"use client"

import { createContext, ReactNode, useContext, useState } from "react"
import dynamic from "next/dynamic"

import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

const MoonPayProvider = dynamic(
  () => import("@moonpay/moonpay-react").then((mod) => mod.MoonPayProvider),
  { ssr: false }
)

const MoonPayBuyWidget = dynamic(
  () => import("@moonpay/moonpay-react").then((mod) => mod.MoonPayBuyWidget),
  { ssr: false }
)

interface MoonPayContextType {
  showWidget: boolean
  setShowWidget: (show: boolean) => void
}

const MoonPayContext = createContext<MoonPayContextType | undefined>(undefined)

// const handleGetSignature = async (url: string): Promise<string> => {
//   const response = await fetch(`${env.NEXT_PUBLIC_API_PATH}/sign-url?url=${url}`)
//   const signature = await response.text()
//   return signature
// }

export const MoonPayContextProvider = ({ children }: { children: ReactNode }) => {
  const [showWidget, setShowWidget] = useState(false)

  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  return (
    <MoonPayContext.Provider value={{ showWidget, setShowWidget }}>
      <MoonPayProvider apiKey={env.NEXT_PUBLIC_MOONPAY_API_KEY} debug>
        {showWidget && primaryWallet && (
          <MoonPayBuyWidget
            variant="overlay"
            // email={profile?.email}
            baseCurrencyCode="usd"
            baseCurrencyAmount="100"
            defaultCurrencyCode="sol"
            walletAddress={primaryWallet}
            // redirectURL={window.location.href}
            // onUrlSignatureRequested={handleGetSignature}
            visible={showWidget}
            onClose={async () => {
              setShowWidget(false)
              return Promise.resolve()
            }}
          />
        )}
        {children}
      </MoonPayProvider>
    </MoonPayContext.Provider>
  )
}

export const useMoonPay = () => {
  const context = useContext(MoonPayContext)

  if (!context) {
    throw new Error("useMoonPay must be used within a MoonPayContextProvider")
  }

  return context
}
