"use client"

import { useMemo } from "react"
import { ChevronDown, Plus, Sparkles, Star } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetAllFavoritesQuery, useGetAllListsQuery } from "@shotgun/hooks/favorites"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import InsightsDrawer from "../../perps/_components/InsightsDrawer"
import { SkeletonTraderCard } from "../../perps/_components/PerpsCard"
import SortDrawer from "../../perps/_components/SortDrawer"
import SpotCard from "../../spot/_components/SpotCard"
import SpotTable from "../../spot/_components/SpotTable"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Image } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import { DialogTrigger } from "~/components/ui/Dialog"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"

import { SpotTier, TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"

import { apiBaseUrl, spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import mockdata2 from "../mockdata2.json"
import FavoritesCard from "./FavoritesCard"
import FavoritesMenu from "./FavoritesMenu"
import AddListDialog from "./FavoritesMenu/AddListDialog"

const SpotFavorites = () => {
  const [{ listIdx, sortBy, sortDir, page, pageSize }] = useFavoritesQueryState()

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.SPOT })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })

  const traderAddresses = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    if (selectedList) {
      const ids = selectedList.favorites

      return favorites?.filter((list) => ids.includes(list._id)).map((list) => list.wallet)
    }

    return favorites?.map((list) => list.wallet)
  }, [favorites, listIdx, lists])

  const spotsQuery = useSpotsQuery(
    spotApiBaseUrl,
    {
      chain: ChainKeys.SOLANA,
      limit: pageSize,
      offset: pageSize * page,
      sortBy,
      tier: SpotTier.ALL_TIME,
      sortDir,
      filters: {},
      traderAddresses,
    },
    { enabled: Boolean(favorites) && traderAddresses?.length !== 0 }
  )

  console.log(spotsQuery.data)
  if (isDesktop) {
    return (
      <div className="flex min-h-0 flex-1 gap-2">
        <SpotTable query={spotsQuery} isEmpty={traderAddresses?.length === 0} />

        <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
          <FavoritesCard />

          <FeatureEnabled featureFlag="DEV_ENV">
            <Card title="Top Buys (7d)" className="flex min-h-0 flex-1 flex-col">
              <CardHeader>
                <CardTitle>
                  <Sparkles className="stroke-foreground-tertiary size-4" />
                  Top Buys (7d)
                </CardTitle>
              </CardHeader>
              {mockdata2.map((token) => (
                <div key={token.token.denom} className="flex justify-between px-4 py-2">
                  <div className="flex items-center gap-3">
                    <Image className="size-5 rounded-full" src={token.token.image} />
                    <p>{token.token.denom}</p>
                  </div>

                  <div className="text-end">
                    <p>{formatCurrency(token.buy_avg_amount)}</p>
                    <p className="text-foreground-tertiary">251 Traders</p>
                  </div>
                </div>
              ))}
            </Card>
          </FeatureEnabled>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
      <div className="flex justify-between border-y p-2">
        <Drawer>
          <DrawerTrigger asChild>
            <div className="flex items-center gap-2 p-2 text-sm font-medium">
              <Star size={16} className="stroke-foreground-tertiary" />

              {lists?.[listIdx - 1]?.name ?? "All Favorites"}

              <ChevronDown size={16} className="stroke-foreground-tertiary" />
            </div>
          </DrawerTrigger>

          <DrawerContent className="h-[75dvh]">
            <DrawerHeader>
              <Star className="stroke-foreground-tertiary size-4" />
              <DrawerTitle> My Favorites Lists</DrawerTitle>

              <AddListDialog type={TraderType.SPOT}>
                <DialogTrigger className={cn(buttonVariants({ variant: "ghost" }), "ml-auto")}>
                  <Plus size={16} className="stroke-foreground" />
                  New list
                </DialogTrigger>
              </AddListDialog>
            </DrawerHeader>

            <FavoritesMenu />
          </DrawerContent>
        </Drawer>

        <div className="flex gap-2">
          <InsightsDrawer />
          <SortDrawer />
        </div>
      </div>

      {spotsQuery.isLoading
        ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
        : spotsQuery.data?.response.map((trader, index) => <SpotCard key={index} data={trader} />)}
    </div>
  )
}

export default SpotFavorites
