"use client"

import { useMemo } from "react"
import { Compass, Star } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import { useGetAllFavoritesQuery, useGetAllListsQuery } from "@shotgun/hooks/favorites"
import { useTradersQuery } from "@shotgun/hooks/perps"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { PerpsTable } from "../../perps/_components"
import Card from "~/components/Card"

import { TraderType } from "@shotgun/types"
import { usePerpsStore } from "@shotgun/zustand"

import { shotgunApiBaseUrl } from "~/constants"
import { env } from "~/env"
import FavoritesMenu from "./FavoritesMenu"

const url = String(env.NEXT_PUBLIC_SHOTGUN_API_PATH)

const PerpsFavorites = () => {
  const [{ tier, listIdx, protocols, sortBy, sortDir, page, pageSize }] = useFavoritesQueryState()

  const filters = usePerpsStore((s) => s.filters)

  const { data: favorites } = useGetAllFavoritesQuery(url, { type: TraderType.PERPS })
  const { data: lists } = useGetAllListsQuery(shotgunApiBaseUrl, { type: TraderType.PERPS })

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
      // hasOpenTrade: openOrders,
      filters: Object.values(filters).filter((filter) => filter.isActive),
    },
    { enabled: Boolean(favorites) }
  )

  // const insightsQuery = useFavoritesTraderInsightsQuery(apiBaseUrl, {
  //   tier,
  //   filters: Object.values(filters).filter((filter) => filter.isActive),
  //   listId: selectedList?._id ?? null,
  // })

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      <PerpsTable
        query={
          // traderAddresses.length > 0 ?
          tradersQuery
          // { ...tradersQuery, data: { response: data, total: 0, has_next: false, pagination: [] } }
        }
      />

      <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
        <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
          <FavoritesMenu />
        </Card>

        <Card title="Insights" className="min-h-0 flex-1" Icon={Compass}>
          <></>
          {/* <TraderInsights query={{ data: [] as TraderInsights[], isLoading: false }} /> */}
        </Card>
      </div>
    </div>
  )
}

export default PerpsFavorites
