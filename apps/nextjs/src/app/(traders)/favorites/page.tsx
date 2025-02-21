"use client"

import { useEffect, useMemo, useState } from "react"
import Head from "next/head"
import { Check, Compass, Crosshair, SortDescIcon, Star, User } from "lucide-react"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useIsDesktop } from "../../../hooks"
import { useGetFavorites, useGetUserLists } from "./_hooks"
import useFavoritesTraderInsightsQuery from "./_hooks/useFavoritesTraderInsightsQuery"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useTradersQuery } from "@shotgun/hooks/perps"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { TraderInsights } from "../perps/_components"
import FlashBuySheet from "../perps/_components/FlashBuySheet"
import PerpsTable, { sortByArray } from "../perps/_components/PerpsTable"
import ProtocolsDialog from "../perps/_components/ProtocolsDialog"
import SpotTable from "../spot/_components/SpotTable"
import { FavoritesMenu } from "./_components"
import BottomMenu, { BottomMenuRoute } from "~/components/BottomMenu"
import Card from "~/components/Card"
import MainTab from "~/components/MainTab"
import { Image } from "~/components/ui"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { SortDir, statsKeysLabelMap, Tier, TierStatsKeys } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { useAccountStore, usePerpsStore } from "@shotgun/zustand"

import favoritesData from "./mockdata.json"
import mockdata from "./mockdata2.json"

const navItems: BottomMenuRoute[] = [
  { text: "Futures Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
]

const tabs = ["discovery", "copiers"] as const

const FavoritesPage = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState("Futures Traders")
  const [perpsTab, setPerpsTab] = useState<"perps-favorites" | "spot-favorites">("perps-favorites")

  const [
    { tier, listIdx, activeTab, openOrders, protocols, sortBy, sortDir, page, pageSize },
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

  const isDesktop = useIsDesktop()

  const { formatCurrency } = useCurrencyFormatter()

  const wallet = useAccountStore((s) => s.wallet)
  const filters = usePerpsStore((s) => s.filters)

  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const { data: favorites } = useGetFavorites()
  const { data: favoritesLists } = useGetUserLists()

  const selectedList = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0 || listIdx === 0) {
      return null
    }

    return favoritesLists[listIdx - 1] //TODO: fix favorites index based search
  }, [favoritesLists, listIdx])

  //   TODO: do this directly???
  const traderAddresses = useMemo(() => {
    const favoriteAddressesList = new Set<string>()
    if (selectedList) {
      selectedList.favorite_users_list.forEach((address) => favoriteAddressesList.add(address))
    } else {
      favorites?.forEach((list) => favoriteAddressesList.add(list.user_wallet_address))
    }

    return Array.from(favoriteAddressesList)
  }, [favorites, selectedList])

  const tradersQuery = useTradersQuery(
    apiBaseUrl,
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

  const favoritesTraderInsightsQuery = useFavoritesTraderInsightsQuery(apiBaseUrl, {
    tier,
    filters: Object.values(filters).filter((filter) => filter.isActive),
    listId: selectedList?.id ?? null,
  })

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
        <Head>
          <title>Favorites</title>
        </Head>

        <div className="flex items-center justify-between px-4">
          <MainTab
            role="trade-sheet-tab"
            className="mt-2"
            activeTab={perpsTab}
            onChange={setPerpsTab}
            tabs={[
              {
                label: `Perps Favorites${selectedList ? ` (${selectedList.favorite_list_name})` : ""}`,
                value: "perps-favorites",
              },
              {
                label: `Spot Favorites${selectedList ? ` (${selectedList.favorite_list_name})` : ""}`,
                value: "spot-favorites",
              },
            ]}
          />

          <FlashBuySheet />
        </div>

        <div className="flex min-h-0 flex-1 gap-2">
          {perpsTab === "perps-favorites" ? (
            <PerpsTable query={tradersQuery} />
          ) : (
            <SpotTable data={favoritesData} isLoading={false} />
          )}

          <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
            <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
              <FavoritesMenu />
            </Card>
            {perpsTab === "perps-favorites" ? (
              <Card title="Insights" className="min-h-0 flex-1" Icon={Compass}>
                <TraderInsights query={favoritesTraderInsightsQuery} />
              </Card>
            ) : (
              <Card title="Top Buys (7d)" className="min-h-0 flex-1" Icon={Compass}>
                {mockdata.map((token) => (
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
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Favorites</title>
      </Head>

      <div className="flex items-center justify-between border-b border-border-background px-3 py-[10px]">
        <Select
          defaultValue={openOrders ? "open" : "all"}
          onValueChange={(val) =>
            setParams({ openOrders: val === "open" ? true : false, activeTab: "discovery" })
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
                  onClick={async () => {
                    await setParams({ sortBy: entry })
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

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default FavoritesPage
