"use client"

import { useMemo } from "react"
import { Compass, Star } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetAllFavoritesQuery, useGetAllListsQuery } from "@shotgun/hooks/favorites"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import SpotTable from "../../spot/_components/SpotTable"
import Card from "~/components/Card"
import { Image } from "~/components/ui"

import { Tier, TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { useSpotStore } from "@shotgun/zustand"

import { shotgunApiBaseUrl, spotApiBaseUrl } from "~/constants"
import mockdata2 from "../mockdata2.json"
import FavoritesMenu from "./FavoritesMenu"

const SpotFavorites = () => {
  const [{ listIdx, sortBy, sortDir, page, pageSize }] = useFavoritesQueryState()

  const filters = useSpotStore((s) => s.filters)

  const { formatCurrency } = useCurrencyFormatter()

  const { data: lists } = useGetAllListsQuery(shotgunApiBaseUrl, { type: TraderType.SPOT })
  const { data: favorites } = useGetAllFavoritesQuery(shotgunApiBaseUrl, { type: TraderType.SPOT })

  const traderAddresses = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    return selectedList ? selectedList.favorites : favorites?.map((list) => list.wallet)
  }, [favorites, listIdx, lists])

  const spotsQuery = useSpotsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    limit: pageSize,
    offset: pageSize * page,
    sortBy,
    tier: Tier.WEEK,
    sortDir,
    filters: Object.values(filters).filter((filter) => filter.isActive),
    traderAddresses,
  })

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      <SpotTable query={spotsQuery} />

      <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
        <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
          <FavoritesMenu />
        </Card>

        <Card title="Top Buys (7d)" className="min-h-0 flex-1" Icon={Compass}>
          {mockdata2.map((token) => (
            <div className="flex justify-between px-4 py-2">
              <div className="flex items-center gap-3">
                <Image className="size-5 rounded-full" src={token.token.image} />
                <p>{token.token.denom}</p>
              </div>

              <div className="text-end">
                <p>{formatCurrency(token.buy_avg_amount)}</p>
                <p className="text-muted-foreground">251 Traders</p>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

export default SpotFavorites
