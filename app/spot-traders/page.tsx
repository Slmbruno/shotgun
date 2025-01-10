"use client"

import { useEffect } from "react"
import Head from "next/head"
import { Filter, Target } from "lucide-react"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useSpotStatsQuery } from "./_hooks"

import CopyTradeSheet from "../traders/[traderAddress]/_components/CopyTradeSheet"
import { FiltersMenu } from "../traders/components"
import FlashBuyDialog from "../traders/components/FlashBuyDialog"
import MainTab from "../traders/components/MainTab"
import { sortByArray } from "../traders/components/TradersTable"
import SpotCopyTradeTable from "./_components/SpotCopyTradeTable"
import SpotsTable from "./_components/SpotsTable"
import Card from "~/components/Card"
import { Button } from "~/components/ui"

import { useAccountStore } from "~/stores"
import { ProtocolKeys } from "../../constants/protocols"
import useSettingsStore from "../../stores/useSettingsStore"
import { SortDir, Tier } from "../../types"

const tabs = ["discovery", "copiers"] as const

const SpotTradersPage = () => {
  const [{ tier, activeTab, openOrders, protocols, sortBy, sortDir, page, pageSize }, setParams] =
    useQueryStates({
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

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  const SidePanel = () => (
    <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
      <Card title="Filters" className="min-h-0 flex-1" Icon={Filter}>
        <FiltersMenu />
      </Card>
    </div>
  )

  return (
    <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
      <Head>
        <title>Spot Traders</title>
      </Head>
      <div className="flex items-center justify-between">
        <MainTab
          activeTab={activeTab}
          className="ml-4 w-fit"
          onChange={(val) => setParams({ activeTab: val })}
          tabs={[
            { label: "Trader Discovery", value: "discovery" },
            { label: "Copiers", value: "copiers" },
          ]}
        />

        {activeTab === "discovery" ? (
          <FlashBuyDialog />
        ) : (
          <CopyTradeSheet>
            <Button className="gap-2" size="sm">
              <Target className="size-4 shrink-0 stroke-black" />
              <span className="text-white">Create Copy Trade</span>
            </Button>
          </CopyTradeSheet>
        )}
      </div>

      <div className="flex min-h-0 flex-1 gap-2">
        {activeTab === "discovery" ? (
          <SpotsTable data={spotsQuery.data} isLoading={spotsQuery.isPending} />
        ) : (
          <SpotCopyTradeTable />
        )}

        {activeTab === "discovery" && <SidePanel />}
      </div>
    </div>
  )
}

export default SpotTradersPage
