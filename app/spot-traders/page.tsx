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
import useGetFavoritesLists from "../traders/hooks/favorites/useGetFavorites"
import { useSpotStatsQuery } from "./_hooks"

import { FavoritesMenu, FiltersMenu, TraderInsights } from "../traders/components"
import MainTab from "../traders/components/MainTab"
import { sortByArray } from "../traders/components/TradersTable"
import SpotsTable from "./_components/SpotsTable"
import Card from "~/components/Card"

import { useAccountStore } from "~/stores"
import { ProtocolKeys } from "../../constants/protocols"
import useSettingsStore from "../../stores/useSettingsStore"
import { SortDir, Tier, TraderInsights as TraderInsightsType } from "../../types"

const tabs = ["discovery", "favorites", "copiers"] as const

const SpotTradersPage = () => {
  const [
    { tier, activeTab, openOrders, protocols, sortBy, sortDir, page, pageSize, listIdx },
    setParams,
  ] = useQueryStates({
    listIdx: parseAsInteger,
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

  const spotsQuery = useSpotStatsQuery({
    tier,
    page,
    sortBy,
    sortDir,
    protocols,
    traderAddresses: [],
    limit: pageSize,
    offset: pageSize * page,
    hasOpenTrade: openOrders,
    filters: Object.values(filters).filter((filter) => filter.isActive),
  })

  const traderInsightsQuery = useTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    { enabled: activeTab === "discovery" }
  )

  const selectedList = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0 || listIdx === null) {
      return null
    }

    return favoritesLists[listIdx]
  }, [favoritesLists, listIdx])

  const favoritesTraderInsightsQuery = useFavoritesTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    selectedList?.id || null,
    { enabled: activeTab === "favorites" }
  )

  const { data, isLoading } = useMemo<UseQueryResult<TraderInsightsType, Error>>(() => {
    return activeTab === "favorites" ? favoritesTraderInsightsQuery : traderInsightsQuery
  }, [activeTab, favoritesTraderInsightsQuery, traderInsightsQuery])

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  const SidePanel = () => (
    <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
      {activeTab === "discovery" ? (
        <Card title="Filters" className="min-h-0 flex-1" Icon={Filter}>
          <FiltersMenu />
        </Card>
      ) : (
        <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
          <FavoritesMenu />
        </Card>
      )}

      <Card title="Trader Insights" className="min-h-0 flex-1" Icon={Target}>
        <TraderInsights tableData={data} isLoading={isLoading} />
      </Card>
    </div>
  )

  return (
    <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
      <Head>
        <title>Spot Traders</title>
      </Head>

      <MainTab
        activeTab={activeTab}
        className="ml-4 w-fit"
        onChange={(val) => setParams({ activeTab: val })}
        tabs={[
          { label: "Trader Discovery", value: "discovery" },
          { label: "Favorites", value: "favorites" },
          { label: "Copiers", value: "copiers" },
        ]}
      />
      <div className="flex min-h-0 flex-1 gap-2">
        <SpotsTable data={spotsQuery.data} isLoading={spotsQuery.isPending} />

        <SidePanel />
      </div>
    </div>
  )
}

export default SpotTradersPage
