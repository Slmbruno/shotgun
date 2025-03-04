"use client"

import Head from "next/head"

import useFavoritesQueryState from "./_hooks/useFavoritesQueryState"

import FlashBuySheet from "../perps/_components/FlashBuySheet"
import PerpsFavorites from "./_components/PerpsFavorites"
import SpotFavorites from "./_components/SpotFavorites"
import MainTab from "~/components/MainTab"

import { TraderType } from "@shotgun/types"

const FavoritesPage = () => {
  const [{ traderType }, setParams] = useFavoritesQueryState()

  // const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  // useEffect(() => {
  //   cleanupLastSeen()
  // }, [cleanupLastSeen])

  return (
    <div className="flex size-full flex-col lg:gap-3 lg:px-6 lg:pb-6 lg:pt-2">
      <Head>
        <title>Favorites</title>
      </Head>

      <div className="flex items-center justify-between px-4">
        <MainTab
          role="trade-sheet-tab"
          className="mt-2"
          activeTab={traderType}
          onChange={(val) => setParams({ traderType: val })}
          tabs={[
            { label: `Perps Favorites`, value: TraderType.PERPS },
            { label: `Spot Favorites`, value: TraderType.SPOT },
          ]}
        />

        <FlashBuySheet />
      </div>

      {traderType === TraderType.PERPS ? <PerpsFavorites /> : <SpotFavorites />}

      {/* <div className="flex">
        <SortingPopover />
        <FiltersSheet />
      </div> */}
    </div>
  )
}

export default FavoritesPage
