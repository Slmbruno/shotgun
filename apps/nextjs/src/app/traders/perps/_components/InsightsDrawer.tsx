import React, { useMemo } from "react"
import { usePathname } from "next/navigation"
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
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { usePerpsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import TraderInsights from "./TraderInsights"

const InsightsDrawer = () => {
  const [{ listIdx }] = useFavoritesQueryState()
  const [{ tier, protocols }] = usePerpsQueryState()

  const filters = usePerpsStore((s) => s.filters)

  const favoritesTab = usePathname().includes("favorites")

  const traderInsightsQuery = useTraderInsightsQuery(apiBaseUrl, {
    tier,
    protocols,
    filters,
  })

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.PERPS })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.PERPS })

  const wallets = useMemo(() => {
    const selectedList = lists?.[listIdx - 1] ?? null

    if (selectedList) {
      const ids = selectedList.favorites

      return favorites
        ?.filter((list) => ids.includes(list._id))
        .map((list) => ({
          wallet: list.wallet,
          protocol: list.protocol as PerpsProtocolKeys,
        }))
    }

    return favorites?.map((list) => ({
      wallet: list.wallet,
      protocol: list.protocol as PerpsProtocolKeys,
    }))
  }, [favorites, listIdx, lists])

  const favoritesInsights = useFavoritesInsightsQuery(apiBaseUrl, {
    tier,
    wallets,
    open_trades_limit: 10,
    activity_feed_limit: 10,
  })

  return (
    <Drawer>
      <DrawerTrigger className="p-2">
        <Sparkles size={16} className="stroke-foreground-secondary" />
      </DrawerTrigger>

      <DrawerContent className="h-[75dvh]">
        <DrawerHeader>
          <Sparkles size={16} className="stroke-foreground-secondary" />
          <DrawerTitle>Insights</DrawerTitle>
        </DrawerHeader>

        <TraderInsights query={favoritesTab ? favoritesInsights : traderInsightsQuery} />
      </DrawerContent>
    </Drawer>
  )
}

export default InsightsDrawer
