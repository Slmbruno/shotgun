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

import { useIsDesktop } from "../../hooks"
import { useTradersQuery } from "../traders/hooks"
import useFavoritesTraderInsightsQuery from "../traders/hooks/favorites/useFavoritesTraderInsightsQuery"
import useGetFavorites from "../traders/hooks/favorites/useGetFavorites"
import useGetUserLists from "../traders/hooks/favorites/useGetUserLists"

import SpotsTable from "../spot-traders/_components/SpotsTable"
import { TraderInsights } from "../traders/components"
import FlashBuyDialog from "../traders/components/FlashBuyDialog"
import ProtocolsDialog from "../traders/components/ProtocolsDialog"
import TradersTable, { sortByArray } from "../traders/components/TradersTable"
import { FavoritesMenu } from "./_components"
import BottomMenu, { BottomMenuRoute } from "~/components/BottomMenu"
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
import { SortDir, statsKeysLabelMap, Tier, TierStatsKeys } from "../../types"
import favoritesData from "./mockdata.json"

const navItems: BottomMenuRoute[] = [
  { text: "Futures Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
  // { text: 'Feed', Icon: Radio },
]

const tabs = ["discovery", "copiers"] as const

const FavoritesPage = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState("Futures Traders")
  const [perpsTab, setPerpsTab] = useState<"Perps" | "Spot">("Perps")

  const [
    { tier, listIdx, activeTab, openOrders, protocols, sortBy, sortDir, page, pageSize },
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

  const favoritesTraderInsightsQuery = useFavoritesTraderInsightsQuery(
    tier,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    selectedList?.id || null
  )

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
          <div className="flex items-center gap-3">
            <p className="text-base">Favorite Traders</p>
            <TabSwitch
              role="perps"
              activeTab={perpsTab}
              onChange={setPerpsTab}
              tabs={[
                { value: "Perps", label: "Perps" },
                { value: "Spot", label: "Spot" },
              ]}
            />
          </div>
          <FlashBuyDialog />
        </div>

        <div className="flex min-h-0 flex-1 gap-2">
          {perpsTab === "Perps" ? (
            <TradersTable data={tradersQuery.data} isLoading={tradersQuery.isPending} />
          ) : (
            <SpotsTable mockData={favoritesData} isLoading={false} />
          )}

          <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
            <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
              <FavoritesMenu />
            </Card>
            <Card
              title={perpsTab === "Perps" ? "Insights" : "Top Buys (7d)"}
              className="min-h-0 flex-1"
              Icon={Compass}
            >
              <TraderInsights
                tableData={favoritesTraderInsightsQuery.data}
                isLoading={favoritesTraderInsightsQuery.isLoading}
              />
            </Card>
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

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default FavoritesPage
