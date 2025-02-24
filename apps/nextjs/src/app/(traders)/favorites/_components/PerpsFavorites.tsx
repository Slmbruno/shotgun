"use client"

import { useMemo } from "react"
import { Compass, Star } from "lucide-react"

import { useGetFavorites, useGetUserLists } from "../_hooks"
import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import useFavoritesTraderInsightsQuery from "../_hooks/useFavoritesTraderInsightsQuery"
import { useTradersQuery } from "@shotgun/hooks/perps"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { PerpsTable, TraderInsights } from "../../perps/_components"
import Card from "~/components/Card"

import { usePerpsStore } from "@shotgun/zustand"

import FavoritesMenu from "./FavoritesMenu"

const PerpsFavorites = () => {
  const [{ tier, listIdx, openOrders, protocols, sortBy, sortDir, page, pageSize }] =
    useFavoritesQueryState()

  const filters = usePerpsStore((s) => s.filters)

  const { data: favorites } = useGetFavorites()
  const { data: favoritesLists } = useGetUserLists()

  const selectedList = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0 || listIdx === 0) {
      return null
    }

    return favoritesLists[listIdx - 1] //TODO: fix favorites index based search
  }, [favoritesLists, listIdx])

  //   TODO: do this directly???
  const traderAddresses = useMemo(() => {
    const favoriteAddressesList = new Set<string>()
    if (selectedList) {
      selectedList.favorite_users_list.forEach((address) => favoriteAddressesList.add(address))
    } else {
      favorites?.forEach((list) => favoriteAddressesList.add(list.user_wallet_address))
    }

    return Array.from(favoriteAddressesList)
  }, [favorites, selectedList])
  console.log(traderAddresses)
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
      hasOpenTrade: openOrders,
      filters: Object.values(filters).filter((filter) => filter.isActive),
    },
    { enabled: Boolean(favorites) }
  )

  const insightsQuery = useFavoritesTraderInsightsQuery(apiBaseUrl, {
    tier,
    filters: Object.values(filters).filter((filter) => filter.isActive),
    listId: selectedList?.id ?? null,
  })

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      <PerpsTable
        query={
          // traderAddresses.length > 0 ?
          tradersQuery
          // : { ...tradersQuery, data: { response: [], total: 0, has_next: false, pagination: [] } }
        }
      />

      <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
        <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
          <FavoritesMenu />
        </Card>

        <Card title="Insights" className="min-h-0 flex-1" Icon={Compass}>
          <TraderInsights query={insightsQuery} />
        </Card>
      </div>
    </div>
  )
}

export default PerpsFavorites
