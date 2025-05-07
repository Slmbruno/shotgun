"use client"

import { useMemo } from "react"
import { Sparkles } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import {
  useFavoritesInsightsQuery,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"
import { useTradersQuery } from "@shotgun/hooks/perps"

import { PerpsTable, TraderInsights } from "../../perps/_components"
import PerpsCard, { SkeletonTraderCard } from "../../perps/_components/PerpsCard"
import { Card, CardHeader, CardTitle } from "~/components/Card"

import { TraderType } from "@shotgun/types"

import { apiBaseUrl, perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FavoritesCard from "./FavoritesCard"

const PerpsFavorites = () => {
  const [{ tier, listIdx, protocols, sortBy, sortDir, page, pageSize }] = useFavoritesQueryState()

  const isDesktop = useIsDesktop()

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.PERPS })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.PERPS })

  const traderAddresses = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    if (selectedList) {
      const ids = selectedList.favorites

      return favorites?.filter((list) => ids.includes(list._id)).map((list) => list.wallet)
    }

    return favorites?.map((list) => list.wallet)
  }, [favorites, listIdx, lists])

  const tradersQuery = useTradersQuery(
    perpsApiBaseUrl,
    {
      tier,
      page,
      sortBy,
      sortDir,
      protocols,
      traderAddresses,
      limit: pageSize,
      offset: pageSize * page,
      filters: {},
    },
    { enabled: Boolean(favorites) && traderAddresses?.length !== 0 }
  )

  const insightsQuery = useFavoritesInsightsQuery(perpsApiBaseUrl, {
    tier,
    traderAddresses,
    open_trades_limit: 10,
    activity_feed_limit: 10,
  })

  if (isDesktop) {
    return (
      <div className="flex min-h-0 flex-1 gap-2">
        <PerpsTable query={tradersQuery} isEmpty={traderAddresses?.length === 0} />

        <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
          <FavoritesCard />

          <Card title="Insights" className="min-h-0 flex-1">
            <CardHeader>
              <CardTitle>
                <Sparkles size={16} className="stroke-muted-foreground size-4" />
                Insights
              </CardTitle>
            </CardHeader>

            <TraderInsights query={insightsQuery} />
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
      {tradersQuery.isLoading
        ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
        : tradersQuery.data?.response.map((trader, index) => (
            <PerpsCard key={index} data={trader} />
          ))}
    </div>
  )
}

export default PerpsFavorites
