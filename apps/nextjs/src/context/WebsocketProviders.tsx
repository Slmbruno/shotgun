"use client"

import React from "react"

import { WalletBalancesWebsocketProvider } from "~/app/traders/favorites/WalletBalancesWebsocketProvider"
import WalletTradesWebsocketProvider from "~/app/traders/favorites/WalletTradesWebsocketProvider"

const WebsocketProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <WalletBalancesWebsocketProvider>
      <WalletTradesWebsocketProvider>{children}</WalletTradesWebsocketProvider>
    </WalletBalancesWebsocketProvider>
  )
}

export default WebsocketProviders
