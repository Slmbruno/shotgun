"use client"

import React from "react"

import { WalletBalancesWebsocketProvider } from "~/app/traders/favorites/WalletBalancesWebsocketProvider"
import WalletTradesWebsocketProvider from "~/app/traders/favorites/WalletTradesWebsocketProvider"
import { PricesClientProvider } from "./PricesClientProvider"

const WebsocketProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <WalletBalancesWebsocketProvider>
      <WalletTradesWebsocketProvider>
        <PricesClientProvider>{children}</PricesClientProvider>
      </WalletTradesWebsocketProvider>
    </WalletBalancesWebsocketProvider>
  )
}

export default WebsocketProviders
