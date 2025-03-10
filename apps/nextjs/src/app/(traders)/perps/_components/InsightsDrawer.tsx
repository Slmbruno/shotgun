import React, { useMemo } from "react"
import { Sparkles } from "lucide-react"

import usePerpsQueryState from "../_hooks/usePerpsQueryState"
import useFavoritesQueryState from "../../favorites/_hooks/useFavoritesQueryState"
import {
  useFavoritesInsightsQuery,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"
import { useTraderInsightsQuery } from "@shotgun/hooks/perps"

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"

import { TraderType } from "@shotgun/types"
import { usePerpsStore } from "@shotgun/zustand"

import { apiBaseUrl, shotgunApiBaseUrl } from "~/constants"
import TraderInsights from "./TraderInsights"

const InsightsDrawer = () => {
  const [{ listIdx }] = useFavoritesQueryState()
  const [{ tab, tier, protocols }] = usePerpsQueryState()

  const filters = usePerpsStore((s) => s.filters)

  const traderInsightsQuery = useTraderInsightsQuery(apiBaseUrl, {
    tier,
    protocols,
    filters: Object.values(filters).filter((filter) => filter.isActive),
  })

  const { data: lists } = useGetAllListsQuery(shotgunApiBaseUrl, { type: TraderType.PERPS })
  const { data: favorites } = useGetAllFavoritesQuery(shotgunApiBaseUrl, { type: TraderType.PERPS })

  const traderAddresses = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    return selectedList ? selectedList.favorites : favorites?.map((list) => list.wallet)
  }, [favorites, listIdx, lists])

  const favoritesInsights = useFavoritesInsightsQuery(apiBaseUrl, {
    tier,
    traderAddresses,
    open_trades_limit: 10,
    activity_feed_limit: 10,
  })

  return (
    <Drawer>
      <DrawerTrigger className="p-2">
        <Sparkles size={16} />
      </DrawerTrigger>

      <DrawerContent className="h-[75dvh]">
        <DrawerHeader>
          <Sparkles size={20} />
          <DrawerTitle>Insights</DrawerTitle>
        </DrawerHeader>

        <TraderInsights query={tab === "favorites" ? favoritesInsights : traderInsightsQuery} />
      </DrawerContent>
    </Drawer>
  )
}

export default InsightsDrawer
