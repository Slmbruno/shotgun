"use client"

import { useEffect, useMemo, useState } from "react"
import Head from "next/head"
import { UseQueryResult } from "@tanstack/react-query"
import { Check, Crosshair, SortDescIcon, User } from "lucide-react"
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
import useGetFavoritesLists from "./hooks/favorites/useGetFavoritesLists"

import BottomMenu, { BottomMenuRoute } from "../../components/BottomMenu"
import ConnectButton from "../../components/ConnectButton"
import Dropdown from "../../components/Dropdown"
import { FavoritesMenu, FiltersMenu, TraderInsights, TradersTable } from "./components"
import ProtocolsDialog from "./components/ProtocolsDialog"
import TraderCard, { SkeletonTraderCard } from "./components/TraderCard"
import { sortByArray } from "./components/TradersTable"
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

const Traders = () => {
  const [selected, setSelected] = useState("Futures Traders")

  const [
    { tier, favorites, openOrders, protocols, sortBy, sortDir, page, pageSize, listIdx },
    setParams,
  ] = useQueryStates({
    listIdx: parseAsInteger.withDefault(0),
    favorites: parseAsBoolean,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(100),
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const isDesktop = useIsDesktop()

  const wallet = useAccountStore((s) => s.wallet)
  const filters = useSettingsStore((s) => s.filters)
  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const { data: favoritesLists } = useGetFavoritesLists()

  const traderAddresses = useMemo(() => {
    if (!favorites) return []

    const favoriteAddressesList = new Set<string>()

    favoritesLists?.forEach((list, index) => {
      if (index !== listIdx) return
      list.list_users.forEach((address) => favoriteAddressesList.add(address))
    })

    return Array.from(favoriteAddressesList)
  }, [favorites, favoritesLists, listIdx])

  const tradersQuery = useTradersQuery({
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

  const listId = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0) {
      return null
    }

    return favoritesLists[0].id
  }, [favoritesLists])

  const favoritesTraderInsightsQuery = useFavoritesTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    listId
  )

  const { data, isLoading } = useMemo<UseQueryResult<TraderInsightsType, Error>>(() => {
    return favorites ? favoritesTraderInsightsQuery : traderInsightsQuery
  }, [favorites, favoritesTraderInsightsQuery, traderInsightsQuery])

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col">
        <Head>
          <title>Futures Traders</title>
        </Head>

        <div className="flex h-full">
          <div className="flex h-full min-w-0 flex-1">
            <div className="flex size-full flex-col">
              {/* <div className="flex items-center justify-between px-5 py-[10px]">
                <PerpsSwitch />
              </div> */}

              <TradersTable data={tradersQuery.data} isLoading={tradersQuery.isPending} />
            </div>
          </div>

          <div className="flex h-full w-[386px] flex-col border-l border-border-background">
            {favorites ? (
              <Dropdown name="Favorites List">
                {wallet ? (
                  <FavoritesMenu />
                ) : (
                  <div className="grid h-full place-content-center border-t border-border-background">
                    <ConnectButton />
                  </div>
                )}
              </Dropdown>
            ) : (
              <Dropdown name="Filters">
                <FiltersMenu />
              </Dropdown>
            )}

            <Dropdown name="Trader Insights">
              <TraderInsights tableData={data} isLoading={isLoading} />
            </Dropdown>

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
          defaultValue={openOrders ? "open" : favorites ? "favorites" : "all"}
          onValueChange={(val) =>
            setParams({
              openOrders: val === "open" ? true : false,
              favorites: val === "favorites" ? true : false,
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
          <Popover>
            <PopoverTrigger className="p-2">
              <SortDescIcon size={16} />
            </PopoverTrigger>
            <PopoverContent align="end">
              {sortByArray.map((entry) => (
                <button
                  onClick={() => setParams({ sortBy: entry })}
                  key={entry}
                  className={cn(
                    "relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-2 pr-8 text-xs outline-none focus:bg-hover-secondary focus:text-white data-[disabled]:pointer-events-none data-[disabled]:opacity-50 lg:text-sm"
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
        <div className="flex min-h-0 flex-1">
          <TraderInsights tableData={data} isLoading={isLoading} />
        </div>
      )}

      {/*   : (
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
       ) */}

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default Traders
