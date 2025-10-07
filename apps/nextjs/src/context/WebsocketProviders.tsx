"use client"

import React from "react"
import { usePathname } from "next/navigation"

import { TopMoversWebSocketProvider } from "~/app/top-movers/_hooks/useTopMoversWebSocket"

import { WalletBalancesWebsocketProvider } from "~/app/traders/favorites/WalletBalancesWebsocketProvider"
import WalletTradesWebsocketProvider from "~/app/traders/favorites/WalletTradesWebsocketProvider"
import { TrenchesWebSocketClientProvider } from "~/app/trenches/useTrenchesWebSocket"

const WebsocketProviders = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()

  const isTrenchesPage = pathname.startsWith("/trenches")
  const isTopMoversPage = pathname.startsWith("/top-movers")

  let content = children

  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  // after this is refactor remove "use client" from line 1
  if (isTrenchesPage) {
    content = <TrenchesWebSocketClientProvider>{content}</TrenchesWebSocketClientProvider>
  }

  if (isTopMoversPage) {
    content = <TopMoversWebSocketProvider>{content}</TopMoversWebSocketProvider>
  }

  return (
    <WalletBalancesWebsocketProvider>
      <WalletTradesWebsocketProvider>{content}</WalletTradesWebsocketProvider>
    </WalletBalancesWebsocketProvider>
  )
}

export default WebsocketProviders
