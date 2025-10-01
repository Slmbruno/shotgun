import React from "react"

import { TopMoversWebSocketProvider } from "~/app/top-movers/_hooks/useTopMoversWebSocket"

import { WalletBalancesWebsocketProvider } from "~/app/traders/favorites/WalletBalancesWebsocketProvider"
import WalletTradesWebsocketProvider from "~/app/traders/favorites/WalletTradesWebsocketProvider"
import { TrenchesWebSocketClientProvider } from "~/app/trenches/useTrenchesWebSocket"

const WebsocketProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <WalletBalancesWebsocketProvider>
      <TrenchesWebSocketClientProvider>
        <TopMoversWebSocketProvider>
          <WalletTradesWebsocketProvider>{children}</WalletTradesWebsocketProvider>
        </TopMoversWebSocketProvider>
      </TrenchesWebSocketClientProvider>
    </WalletBalancesWebsocketProvider>
  )
}

export default WebsocketProviders
