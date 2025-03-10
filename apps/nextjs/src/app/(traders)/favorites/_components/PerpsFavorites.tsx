"use client"

import { useMemo } from "react"
import { Compass, Star } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import {
  useFavoritesInsightsQuery,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"
import { useTradersQuery } from "@shotgun/hooks/perps"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { PerpsTable, TraderInsights } from "../../perps/_components"
import TraderCard, { SkeletonTraderCard } from "../../perps/_components/TraderCard"
import Card from "~/components/Card"

import { TraderType } from "@shotgun/types"
import { usePerpsStore } from "@shotgun/zustand"

import { shotgunApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FavoritesMenu from "./FavoritesMenu"

const PerpsFavorites = () => {
  const [{ tier, listIdx, protocols, sortBy, sortDir, page, pageSize }] = useFavoritesQueryState()

  const isDesktop = useIsDesktop()

  const filters = usePerpsStore((s) => s.filters)

  const { data: lists } = useGetAllListsQuery(shotgunApiBaseUrl, { type: TraderType.PERPS })
  const { data: favorites } = useGetAllFavoritesQuery(shotgunApiBaseUrl, { type: TraderType.PERPS })

  const traderAddresses = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    return selectedList ? selectedList.favorites : favorites?.map((list) => list.wallet)
  }, [favorites, listIdx, lists])

  const tradersQuery = useTradersQuery(
    apiBaseUrl,
    {
      tier,
      page,
      sortBy,
      sortDir,
      protocols,
      traderAddresses,
      limit: pageSize,
      offset: pageSize * page,
      filters,
    },
    { enabled: Boolean(favorites) }
  )

  const insightsQuery = useFavoritesInsightsQuery(apiBaseUrl, {
    tier,
    traderAddresses,
    open_trades_limit: 10,
    activity_feed_limit: 10,
  })

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      {isDesktop ? (
        <PerpsTable query={tradersQuery} />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
          {tradersQuery.isLoading
            ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
            : tradersQuery.data?.response.map((trader, index) => (
                <TraderCard key={index} data={trader} />
              ))}
        </div>
      )}

      {isDesktop && (
        <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
          <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
            <FavoritesMenu />
          </Card>

          <Card title="Insights" className="min-h-0 flex-1" Icon={Compass}>
            <TraderInsights query={insightsQuery} />
          </Card>
        </div>
      )}
    </div>
  )
}

export default PerpsFavorites
