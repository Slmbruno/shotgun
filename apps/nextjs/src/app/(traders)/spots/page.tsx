"use client"

import { useEffect } from "react"
import Head from "next/head"
import { Filter } from "lucide-react"
import { parseAsInteger, parseAsStringEnum, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useSpotStatsQuery } from "@shotgun/hooks/spots"
import { spotApiBaseUrl } from "node_modules/@shotgun/hooks/src/constants"

import { FiltersMenu } from "../perps/_components"
import CopiersTable from "../perps/_components/CopiersTable"
import FlashBuyDialog from "../perps/_components/FlashBuySheet"
import MainTab from "../perps/_components/MainTab"
import CopyTradeSheet from "../perps/[address]/_components/CopyTradeSheet"
import SpotsTable, { sortByArray } from "./_components/SpotsTable"
import mockdata from "./_components/SpotsTable/mockdata.json"
import Card from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { SPOTS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { SortDir, Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { useSpotsStore } from "@shotgun/zustand"

import { env } from "~/env"
import { useAccountStore } from "~/stores"

const tabs = ["discovery", "copiers"] as const

const SpotTradersPage = () => {
  const [{ activeTab, tier, sortBy, sortDir, page, pageSize }, setParams] = useQueryStates({
    activeTab: parseAsStringLiteral(tabs).withDefault("discovery"),
    page: parseAsInteger.withDefault(0),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.WEEK),
    pageSize: parseAsInteger.withDefault(30),
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const filters = useSpotsStore((s) => s.filters)
  const { setFilters, resetPagination } = useSpotsStore((s) => s.actions)

  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const spotsQuery = useSpotStatsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    limit: pageSize,
    offset: pageSize * page,
    sortBy,
    tier,
    sortDir,
    filters: Object.values(filters).filter((filter) => filter.isActive),
  })

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  return (
    <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
      <Head>
        <title>Spot Traders</title>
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
            <SpotsTable
              data={env.NEXT_PUBLIC_DEV_ENV === "true" ? spotsQuery.data : mockdata}
              isLoading={env.NEXT_PUBLIC_DEV_ENV === "true" ? spotsQuery.isLoading : false}
            />

            <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
              <Card title="Filters" className="min-h-0 flex-1" Icon={Filter}>
                <FiltersMenu
                  filters={filters}
                  setFilters={setFilters}
                  resetPagination={resetPagination}
                  defaults={SPOTS_FILTERS_DEFAULTS}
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

export default SpotTradersPage
