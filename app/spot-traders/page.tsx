"use client"

import { useEffect, useMemo } from "react"
import Head from "next/head"
import { UseQueryResult } from "@tanstack/react-query"
import { Filter, Star, Target } from "lucide-react"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useTraderInsightsQuery } from "../traders/hooks"
import useFavoritesTraderInsightsQuery from "../traders/hooks/favorites/useFavoritesTraderInsightsQuery"
import useGetFavoritesLists from "../traders/hooks/favorites/useGetFavoritesLists"
import { useSpotStatsQuery } from "./_hooks"

import { FavoritesMenu, FiltersMenu, TraderInsights } from "../traders/components"
import { sortByArray } from "../traders/components/TradersTable"
import SpotsTable from "./_components/SpotsTable"
import Card from "~/components/Card"
import { TabSwitch } from "~/components/ui"

import { useAccountStore } from "~/stores"
import { ProtocolKeys } from "../../constants/protocols"
import useSettingsStore from "../../stores/useSettingsStore"
import { SortDir, Tier, TraderInsights as TraderInsightsType } from "../../types"

const tabs = ["discovery", "favorites"] as const

const SpotTradersPage = () => {
  const [
    { tier, activeTab, openOrders, protocols, sortBy, sortDir, page, pageSize, listIdx },
    setParams,
  ] = useQueryStates({
    listIdx: parseAsInteger.withDefault(0),
    activeTab: parseAsStringLiteral(tabs).withDefault("discovery"),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const filters = useSettingsStore((s) => s.filters)
  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const { data: favoritesLists } = useGetFavoritesLists()

  const traderAddresses = useMemo(() => {
    if (activeTab !== "favorites") return []

    const favoriteAddressesList = new Set<string>()

    favoritesLists?.forEach((list, index) => {
      if (index !== listIdx) return
      list.list_users.forEach((address) => favoriteAddressesList.add(address))
    })

    return Array.from(favoriteAddressesList)
  }, [activeTab, favoritesLists, listIdx])

  const spotsQuery = useSpotStatsQuery({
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
  })

  const traderInsightsQuery = useTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive)
  )

  const selectedList = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0) {
      return null
    }

    return favoritesLists[listIdx]
  }, [favoritesLists, listIdx])

  const favoritesTraderInsightsQuery = useFavoritesTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    selectedList?.id || null
  )

  const { data, isLoading } = useMemo<UseQueryResult<TraderInsightsType, Error>>(() => {
    return activeTab === "favorites" ? favoritesTraderInsightsQuery : traderInsightsQuery
  }, [activeTab, favoritesTraderInsightsQuery, traderInsightsQuery])

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  const SidePanel = () => (
    <div className="flex h-full w-[363px] flex-col gap-6">
      {activeTab === "discovery" ? (
        <Card title="Filters" className="min-h-0 flex-1" Icon={Filter}>
          <FiltersMenu />
        </Card>
      ) : (
        <Card title="Favorites List" className="min-h-0 flex-1" Icon={Star}>
          <FavoritesMenu />
        </Card>
      )}

      <Card title="Trader Insights" className="min-h-0 flex-1" Icon={Target}>
        <TraderInsights tableData={data} isLoading={isLoading} />
      </Card>
    </div>
  )

  return (
    <div className="flex size-full gap-6 p-6">
      <Head>
        <title>Futures Traders</title>
      </Head>

      <div className="flex flex-1 flex-col gap-4">
        <TabSwitch
          activeTab={activeTab}
          className="w-fit"
          onChange={(val) => setParams({ activeTab: val })}
          tabs={[
            { label: "Trader Discovery", value: "discovery" },
            { label: "Favorites", value: "favorites" },
          ]}
        />

        <SpotsTable data={spotsQuery.data} isLoading={spotsQuery.isPending} />
      </div>

      <SidePanel />
    </div>
  )
}

export default SpotTradersPage
