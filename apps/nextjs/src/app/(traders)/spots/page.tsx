"use client"

import { useEffect } from "react"
import Head from "next/head"
import { Filter } from "lucide-react"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { FiltersMenu } from "../perps/_components"
import CopiersTable from "../perps/_components/CopiersTable"
import FlashBuyDialog from "../perps/_components/FlashBuySheet"
import MainTab from "../perps/_components/MainTab"
import CopyTradeSheet from "../perps/[address]/_components/CopyTradeSheet"
import SpotsTable, { sortByArray } from "./_components/SpotsTable"
import Card from "~/components/Card"

import { SortDir, Tier } from "@shotgun/types"

import { ProtocolKeys } from "~/constants/protocols"
import { useAccountStore } from "~/stores"

const tabs = ["discovery", "copiers"] as const

const SpotTradersPage = () => {
  const [{ activeTab /* openOrders, protocols, sortBy, sortDir, page, pageSize */ }, setParams] =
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

  // const filters = useSettingsStore((s) => s.filters)
  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  // const spotsQuery = useSpotStatsQuery({
  //   tier,
  //   page,
  //   sortBy,
  //   sortDir,
  //   protocols,
  //   traderAddresses: [],
  //   limit: pageSize,
  //   offset: pageSize * page,
  //   hasOpenTrade: openOrders,
  //   filters: Object.values(filters).filter((filter) => filter.isActive),
  // })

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

      <div className="flex min-h-0 flex-1 gap-2">
        {activeTab === "discovery" ? <SpotsTable isLoading={false} /> : <CopiersTable />}

        {activeTab === "discovery" && <SidePanel />}
      </div>
    </div>
  )
}

export default SpotTradersPage
