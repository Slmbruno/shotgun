"use client"

import { useEffect, useState } from "react"
import Head from "next/head"
import { Check, Compass, Crosshair, Filter, SortDescIcon, User } from "lucide-react"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useGetFavorites } from "../favorites/_hooks"
import { useTraderInsightsQuery, useTradersQuery } from "@shotgun/hooks/perps"
import { useIsDesktop } from "~/hooks"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { FiltersMenu, TraderInsights, TradersTable } from "./_components"
import CopiersTable from "./_components/CopiersTable"
import FlashBuyDialog from "./_components/FlashBuySheet"
import MainTab from "./_components/MainTab"
import ProtocolsDialog from "./_components/ProtocolsDialog"
import TraderCard, { SkeletonTraderCard } from "./_components/TraderCard"
import { sortByArray } from "./_components/TradersTable"
import CopyTradeSheet from "./[address]/_components/CopyTradeSheet"
import BottomMenu, { BottomMenuRoute } from "~/components/BottomMenu"
import Card from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { SortDir, statsKeysLabelMap, Tier, TierStatsKeys } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { usePerpsStore } from "@shotgun/zustand"

import { env } from "~/env"
import { useAccountStore } from "~/stores"

const navItems: BottomMenuRoute[] = [
  { text: "Futures Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
]

const tabs = ["discovery", "copiers"] as const

const Traders = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState("Futures Traders")

  const [{ tier, activeTab, openOrders, protocols, sortBy, sortDir, page, pageSize }, setParams] =
    useQueryStates({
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
  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const filters = usePerpsStore((s) => s.filters)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

  const { data: favorites } = useGetFavorites()

  const tradersQuery = useTradersQuery(
    apiBaseUrl,
    {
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
    },
    { enabled: Boolean(activeTab === "discovery" || favorites) }
  )

  const traderInsightsQuery = useTraderInsightsQuery(
    apiBaseUrl,
    { tier, protocols, filters: Object.values(filters).filter((filter) => filter.isActive) },
    { enabled: activeTab === "discovery" }
  )

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
        <Head>
          <title>Perps Traders</title>
        </Head>

        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex items-center justify-between">
            <MainTab
              activeTab={activeTab}
              className="ml-4 w-fit"
              onChange={(val) => setParams({ activeTab: val })}
              tabs={[
                { label: "Trader Discovery", value: "discovery" },
                { label: "Copy Trade", value: "copiers" },
              ]}
            />

            {activeTab === "discovery" ? (
              <FlashBuyDialog />
            ) : (
              <CopyTradeSheet title="Create Copy Trade">
                <button className="flex items-center gap-2 rounded-md border border-[#7C95F0] px-2 py-1 text-[#7C95F0]">
                  Create Copy Trade
                </button>
              </CopyTradeSheet>
            )}
          </div>
        </FeatureEnabled>

        <div className="flex min-h-0 flex-1 gap-2">
          {activeTab === "discovery" ? (
            <>
              <TradersTable data={tradersQuery.data} isLoading={tradersQuery.isPending} />

              <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
                <Card title="Filters" className="min-h-0 flex-1" Icon={Filter}>
                  <FiltersMenu
                    defaults={PERPS_FILTERS_DEFAULTS}
                    filters={filters}
                    setFilters={setFilters}
                    resetPagination={resetPagination}
                  />
                </Card>

                <Card title="Insights" className="min-h-0 flex-1" Icon={Compass}>
                  <TraderInsights
                    tableData={traderInsightsQuery.data}
                    isLoading={traderInsightsQuery.isLoading}
                  />
                </Card>
              </div>
            </>
          ) : (
            env.NEXT_PUBLIC_QA_TESTING === "true" && <CopiersTable />
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Perps Traders</title>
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

      {selected === "Futures Traders" ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3">
          {tradersQuery.isLoading
            ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
            : tradersQuery.data?.response.map((trader, index) => (
                <TraderCard key={index} data={trader} />
              ))}
        </div>
      ) : (
        <TraderInsights
          tableData={traderInsightsQuery.data}
          isLoading={traderInsightsQuery.isLoading}
        />
      )}

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default Traders
