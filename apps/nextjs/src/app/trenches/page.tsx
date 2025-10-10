import React from "react"

import BlacklistDialog from "./_components/BlacklistDialog"
import WalletsDropdown from "~/components/WalletsDropdown"

import TrenchesView from "./TrenchesView"
import { TrenchesWebSocketClientProvider } from "./useTrenchesWebSocket"

const TrenchesPage = () => {
  return (
    <TrenchesWebSocketClientProvider>
      <div className="mx-auto flex min-w-0 flex-1 flex-col gap-4 p-2 lg:p-6">
        <div className="hidden items-center justify-between lg:flex">
          <p className="text-xl font-semibold">Trenches</p>

          <div className="flex items-center gap-4">
            <BlacklistDialog />
            <WalletsDropdown trading />
          </div>
        </div>

        <TrenchesView />
      </div>
    </TrenchesWebSocketClientProvider>
  )
}

export default TrenchesPage
