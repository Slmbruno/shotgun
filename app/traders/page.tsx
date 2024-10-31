"use client"

import { useMemo, useState } from "react"
import Head from "next/head"
import { UseQueryResult } from "@tanstack/react-query"
import { Crosshair, User } from "lucide-react"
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
import useGetFavoritesList from "./hooks/favorites/useGetFavoritesList"

import PerpsSwitch from "~/components/PerpsSwitch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"
import BottomMenu, { BottomMenuRoute } from "../../components/BottomMenu"
import ConnectButton from "../../components/ConnectButton"
import Dropdown from "../../components/Dropdown"
import { FavoritesMenu, FiltersMenu, TraderInsights, TradersTable } from "./components"
import ProtocolsDialog from "./components/ProtocolsDialog"
import TraderCard, { SkeletonTraderCard } from "./components/TraderCard"
import { sortByArray } from "./components/TradersTable"

import { ProtocolKeys } from "../../constants/protocols"
import useSettingsStore from "../../stores/useSettingsStore"
import { Pagination, SortDir, Tier, TraderInsights as TraderInsightsType } from "../../types"

const navItems: BottomMenuRoute[] = [
  { text: "Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
  // { text: 'Feed', Icon: Radio },
]

const Traders = () => {
  const [selected, setSelected] = useState("Traders")

  // TODO: duplicated on traders table
  const [{ tier, favorites, openOrders, protocols, sortBy, sortDir, page, pageSize }, setParams] =
    useQueryStates({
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

  const wallet = useSettingsStore((s) => s.wallet)
  const filters = useSettingsStore((s) => s.filters)

  const { data: favoritesList } = useGetFavoritesList()
  const traderInsightsQuery = useTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive)
  )

  const listId = useMemo(() => {
    if (!favoritesList || favoritesList.length === 0) {
      return null
    }

    return favoritesList[0].id
  }, [favoritesList])

  const favoritesTraderInsightsQuery = useFavoritesTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    listId
  )

  //TODO: duplicated on traders table
  const [pagination] = useState<Pagination>([]) // TODO

  //TODO: duplicated on traders table
  const tradersAddresses = useMemo(() => {
    if (!favorites) return []

    const favoriteAddressesList = new Set<string>()

    favoritesList?.forEach((list) =>
      list.list_users.forEach((address) => favoriteAddressesList.add(address))
    )

    return Array.from(favoriteAddressesList)
  }, [favorites, favoritesList])

  //TODO: duplicated on traders table
  const tradersQuery = useTradersQuery(
    tier,
    sortBy,
    sortDir,
    pageSize * page,
    pageSize,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    pagination,
    openOrders,
    tradersAddresses
  )

  const { data, isLoading } = useMemo<UseQueryResult<TraderInsightsType, Error>>(() => {
    return favorites ? favoritesTraderInsightsQuery : traderInsightsQuery
  }, [favorites, favoritesTraderInsightsQuery, traderInsightsQuery])

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col">
        <Head>
          <title>Traders</title>
        </Head>

        <div className="flex h-full">
          <div className="flex h-full min-w-0 flex-1">
            <div className="flex size-full flex-col">
              <div className="flex items-center justify-between px-5 py-[10px]">
                <PerpsSwitch />
              </div>

              <TradersTable tier={tier} />
            </div>
          </div>

          <div className="flex h-full w-[455px] flex-col border-l border-border-background">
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

        <ProtocolsDialog />
      </div>

      {selected === "Traders" ? (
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
