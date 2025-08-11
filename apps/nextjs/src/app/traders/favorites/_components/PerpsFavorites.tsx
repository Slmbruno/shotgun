"use client"

import { useMemo } from "react"
import { ChevronDown, Plus, Sparkles, Star } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import {
  useFavoritesInsightsQuery,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"
import { useTradersQuery } from "@shotgun/hooks/perps"

import { PerpsTable, TraderInsights } from "../../perps/_components"
import InsightsDrawer from "../../perps/_components/InsightsDrawer"
import PerpsCard, { SkeletonTraderCard } from "../../perps/_components/PerpsCard"
import SortDrawer from "../../perps/_components/SortDrawer"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { buttonVariants } from "~/components/ui/Button"
import { DialogTrigger } from "~/components/ui/Dialog"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"

import { TraderType } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FavoritesCard from "./FavoritesCard"
import FavoritesMenu from "./FavoritesMenu"
import AddListDialog from "./FavoritesMenu/AddListDialog"

const PerpsFavorites = () => {
  const [{ tier, listIdx, protocols, sortBy, sortDir, page, pageSize }] = useFavoritesQueryState()

  const isDesktop = useIsDesktop()

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.PERPS })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.PERPS })

  const wallets = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    if (selectedList) {
      const ids = selectedList.favorites

      return favorites
        ?.filter((list) => ids.includes(list._id))
        .map((list) => ({ wallet: list.wallet, protocol: list.protocol as PerpsProtocolKeys }))
    }

    return favorites?.map((list) => ({
      wallet: list.wallet,
      protocol: list.protocol as PerpsProtocolKeys,
    }))
  }, [favorites, listIdx, lists])

  const tradersQuery = useTradersQuery(
    apiBaseUrl,
    {
      tier,
      page,
      sortBy,
      sortDir,
      protocols,
      wallets,
      limit: pageSize,
      hasOpenTrade: false,
      offset: pageSize * page,
      filters: {},
    },
    { enabled: Boolean(favorites) && wallets?.length !== 0 }
  )

  const insightsQuery = useFavoritesInsightsQuery(apiBaseUrl, {
    tier,
    wallets,
    open_trades_limit: 10,
    activity_feed_limit: 10,
  })

  if (isDesktop) {
    return (
      <div className="flex min-h-0 flex-1 gap-2">
        <PerpsTable query={tradersQuery} isEmpty={wallets?.length === 0} />

        <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
          <FavoritesCard />

          <Card title="Insights" className="flex min-h-0 flex-1 flex-col">
            <CardHeader>
              <CardTitle>
                <Sparkles size={16} className="stroke-foreground-tertiary size-4" />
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

              <AddListDialog type={TraderType.PERPS}>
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

      {tradersQuery.isLoading
        ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
        : tradersQuery.data?.response.map((trader, index) => (
            <PerpsCard key={index} data={trader} />
          ))}
    </div>
  )
}

export default PerpsFavorites
