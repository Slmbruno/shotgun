"use client"

import { useMemo } from "react"
import { Sparkles, Star } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetAllFavoritesQuery, useGetAllListsQuery } from "@shotgun/hooks/favorites"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import SpotTable from "../../spot/_components/SpotTable"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Image } from "~/components/ui"

import { SpotTier, TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"

import { apiBaseUrl, spotApiBaseUrl } from "~/constants"
import mockdata2 from "../mockdata2.json"
import FavoritesMenu from "./FavoritesMenu"

const SpotFavorites = () => {
  const [{ listIdx, sortBy, sortDir, page, pageSize }] = useFavoritesQueryState()

  const { formatCurrency } = useCurrencyFormatter()

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.SPOT })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })

  const traderAddresses = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    return selectedList ? selectedList.favorites : favorites?.map((list) => list.wallet)
  }, [favorites, listIdx, lists])

  const spotsQuery = useSpotsQuery(
    spotApiBaseUrl,
    {
      chain: ChainKeys.SOLANA,
      limit: pageSize,
      offset: pageSize * page,
      sortBy,
      tier: SpotTier.WEEK,
      sortDir,
      filters: {},
      traderAddresses,
    },
    { enabled: Boolean(favorites) && traderAddresses?.length !== 0 }
  )

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      <SpotTable query={spotsQuery} isEmpty={traderAddresses?.length === 0} />

      <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
        <Card title="My Favorites Lists" className="min-h-0 flex-1">
          <CardHeader>
            <CardTitle>
              <Star className="stroke-muted-foreground size-4" />
              My Favorites Lists
            </CardTitle>
          </CardHeader>
          <FavoritesMenu />
        </Card>

        <FeatureEnabled featureFlag="QA_TESTING">
          <Card title="Top Buys (7d)" className="min-h-0 flex-1">
            <CardHeader>
              <CardTitle>
                <Sparkles className="stroke-muted-foreground size-4" />
                Top Buys (7d)
              </CardTitle>
            </CardHeader>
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
        </FeatureEnabled>
      </div>
    </div>
  )
}

export default SpotFavorites
