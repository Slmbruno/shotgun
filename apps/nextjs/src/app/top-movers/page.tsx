import { TopMoversWebSocketProvider } from "./_hooks/useTopMoversWebSocket"

import TopMoversView from "./_components/TopMoversView"
import WalletsDropdown from "~/components/WalletsDropdown"

const TopMoversPage = () => {
  return (
    <TopMoversWebSocketProvider>
      <div className="mx-auto flex min-w-0 flex-1 flex-col gap-4 p-2 lg:p-6">
        <div className="hidden items-center justify-between lg:flex">
          <p className="text-xl font-semibold">Top Movers</p>
          <WalletsDropdown trading />
        </div>

        <TopMoversView />
      </div>
    </TopMoversWebSocketProvider>
  )
}

export default TopMoversPage
