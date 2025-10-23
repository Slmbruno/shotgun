import { TopMoversWebSocketProvider } from "./_hooks/useTopMoversWebSocket"

import TopMoversView from "./_components/TopMoversView"
import WalletsDropdown from "~/components/WalletsDropdown"

const TopMoversPage = () => {
  return (
    <TopMoversWebSocketProvider>
      <div className="mx-auto flex min-w-0 flex-1 flex-col lg:gap-4 lg:p-6">
        <div className="flex items-center justify-between p-3 lg:p-0">
          <p className="text-xl font-semibold">Top Movers</p>
          <div className="hidden lg:block">
            <WalletsDropdown trading />
          </div>
        </div>

        <TopMoversView />
      </div>
    </TopMoversWebSocketProvider>
  )
}

export default TopMoversPage
