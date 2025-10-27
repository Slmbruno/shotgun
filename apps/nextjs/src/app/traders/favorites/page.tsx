"use client"

import useFavoritesQueryState from "./_hooks/useFavoritesQueryState"

import FlashBuySheet from "../perps/_components/FlashBuySheet"
import PerpsFavorites from "./_components/PerpsFavorites"
import SpotFavorites from "./_components/SpotFavorites"
import MainTab from "~/components/MainTab"

import { TraderType } from "@shotgun/types"

const FavoritesPage = () => {
  const [{ traderType }, setParams] = useFavoritesQueryState()

  return (
    <div className="flex min-w-0 flex-1 flex-col lg:gap-3 lg:px-6 lg:pt-2 lg:pb-6">
      <div className="flex items-center justify-between border-b px-4">
        <MainTab
          role="trade-sheet-tab"
          className="mt-2"
          activeTab={traderType}
          onChange={(val) => setParams({ traderType: val })}
          tabs={[
            { label: `Spot Favorites`, value: TraderType.SPOT },
            { label: `Perps Favorites`, value: TraderType.PERPS },
          ]}
        />

        <FlashBuySheet />
      </div>

      {traderType === TraderType.PERPS ? <PerpsFavorites /> : <SpotFavorites />}
    </div>
  )
}

export default FavoritesPage
