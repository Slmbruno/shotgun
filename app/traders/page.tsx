"use client"

import { useEffect, useMemo, useState } from "react"
import Head from "next/head"
import { UseQueryResult } from "@tanstack/react-query"
import { Check, Crosshair, Filter, SortDescIcon, Star, Target, User } from "lucide-react"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useIsDesktop } from "../../hooks"
import { useTraderInsightsQuery, useTradersQuery } from "./hooks"
import useFavoritesTraderInsightsQuery from "./hooks/favorites/useFavoritesTraderInsightsQuery"
import useGetFavorites from "./hooks/favorites/useGetFavorites"
import useGetUserLists from "./hooks/favorites/useGetUserLists"

import BottomMenu, { BottomMenuRoute } from "../../components/BottomMenu"
import { FavoritesMenu, FiltersMenu, TraderInsights, TradersTable } from "./components"
import ProtocolsDialog from "./components/ProtocolsDialog"
import TraderCard, { SkeletonTraderCard } from "./components/TraderCard"
import { sortByArray } from "./components/TradersTable"
import Card from "~/components/Card"
import { TabSwitch } from "~/components/ui"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { useAccountStore } from "~/stores"
import { cn } from "~/utils"
import { ProtocolKeys } from "../../constants/protocols"
import useSettingsStore from "../../stores/useSettingsStore"
import {
  SortDir,
  statsKeysLabelMap,
  Tier,
  TierStatsKeys,
  TraderInsights as TraderInsightsType,
} from "../../types"

const navItems: BottomMenuRoute[] = [
  { text: "Futures Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
  // { text: 'Feed', Icon: Radio },
]

const tabs = ["discovery", "favorites"] as const

const Traders = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState("Futures Traders")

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

  const isDesktop = useIsDesktop()

  const wallet = useAccountStore((s) => s.wallet)
  const filters = useSettingsStore((s) => s.filters)
  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const { data: favorites } = useGetFavorites()
  const { data: favoritesLists } = useGetUserLists()

  const selectedList = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0 || listIdx === null) {
      return null
    }

    return favoritesLists[listIdx]
  }, [favoritesLists, listIdx])

  //TODO: do this directly???
  const traderAddresses = useMemo(() => {
    if (activeTab !== "favorites") return []

    const favoriteAddressesList = new Set<string>()
    if (selectedList) {
      selectedList.favorite_users_list.forEach((address) => favoriteAddressesList.add(address))
    } else {
      favorites?.forEach((list) => favoriteAddressesList.add(list.user_wallet_address))
    }

    return Array.from(favoriteAddressesList)
  }, [activeTab, favorites, selectedList])

  const tradersQuery = useTradersQuery(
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
    { enabled: Boolean(activeTab === "discovery" || favorites) }
  )

  const traderInsightsQuery = useTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    { enabled: activeTab === "discovery" }
  )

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

  if (isDesktop) {
    return (
      <div className="size-full p-6">
        <Head>
          <title>Futures Traders</title>
        </Head>

        <div className="flex size-full gap-6">
          <div className="flex flex-1 flex-col gap-4">
            <TabSwitch
              activeTab={activeTab}
              className="w-fit"
              onChange={(val) => setParams({ activeTab: val })}
              tabs={[
                { label: "Trader Discovery", value: "discovery" },
                { label: "Favorite Traders", value: "favorites" },
              ]}
            />

            <TradersTable
              data={selectedList?.favorite_users_list.length === 0 ? undefined : tradersQuery.data}
              isLoading={tradersQuery.isPending}
            />
          </div>

          <div className="flex h-full w-[363px] flex-col gap-6">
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

            {/* <Dropdown name="Activity Feed" show={false}>
              <ActivityFeed
                data={
                  favorites
                    ? favoritesTraderInsightsQuery.data?.activity_feed
                    : traderInsightsQuery.data?.activity_feed
                }
                isLoading={
                 isLoading
                }
              />
            </Dropdown> */}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Traders</title>
      </Head>

      <div className="flex items-center justify-between border-b border-border-background px-3 py-[10px]">
        <Select
          defaultValue={openOrders ? "open" : activeTab === "favorites" ? "favorites" : "all"}
          onValueChange={(val) =>
            setParams({
              openOrders: val === "open" ? true : false,
              activeTab: val === "favorites" ? "favorites" : "discovery",
            })
          }
        >
          <SelectTrigger size="sm" className="border-none">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Traders</SelectItem>
            <SelectItem value="favorites" disabled={!wallet}>
              Favorites
            </SelectItem>
          </SelectContent>
        </Select>

        <div className="flex">
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger className="p-2">
              <SortDescIcon size={16} />
            </PopoverTrigger>
            <PopoverContent align="end">
              {sortByArray.map((entry) => (
                <button
                  onClick={() => {
                    setParams({ sortBy: entry })
                    setIsOpen(false)
                  }}
                  key={entry}
                  className={cn(
                    "relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-2 pr-8 text-xs outline-none focus:text-white data-[disabled]:pointer-events-none data-[disabled]:opacity-50 lg:text-sm"
                  )}
                >
                  Highest {statsKeysLabelMap[entry as TierStatsKeys]}
                  <span className="absolute right-2 flex size-3.5 items-center justify-center">
                    {sortBy === entry && <Check className="size-4 stroke-primary" />}
                  </span>
                </button>
              ))}
            </PopoverContent>
          </Popover>

          <ProtocolsDialog />
        </div>
      </div>

      {selected === "Futures Traders" ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3">
          {tradersQuery.isLoading
            ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
            : tradersQuery.data?.response.map((trader, index) => (
                <TraderCard key={index} data={trader} />
              ))}
        </div>
      ) : (
        <TraderInsights tableData={data} isLoading={isLoading} />
      )}

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default Traders
