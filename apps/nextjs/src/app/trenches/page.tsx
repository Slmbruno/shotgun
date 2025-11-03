import React from "react"

import BlacklistDialog from "./_components/BlacklistDialog"
import WalletsDropdown from "~/components/WalletsDropdown"

import TrenchesView from "./TrenchesView"
import { TrenchesWebSocketClientProvider } from "./useTrenchesWebSocket"

const TrenchesPage = () => {
  return (
    <TrenchesWebSocketClientProvider>
      <div className="mx-auto flex min-w-0 flex-1 flex-col lg:gap-4 lg:p-6">
        <div className="flex items-center justify-between p-3 lg:p-0">
          <p className="text-base font-semibold lg:text-xl">Trenches</p>

          <div className="flex items-center gap-4">
            <BlacklistDialog />

            <div className="hidden lg:block">
              <WalletsDropdown trading />
            </div>
          </div>
        </div>

        <TrenchesView />
      </div>
    </TrenchesWebSocketClientProvider>
  )
}

export default TrenchesPage
