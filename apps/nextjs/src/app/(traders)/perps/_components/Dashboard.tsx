"use client"

import React, { useState } from "react"
import { Compass, Crosshair, Filter, User } from "lucide-react"

import usePerpsParams from "../_hooks/usePerpsParams"
import { useTraderInsightsQuery, useTradersQuery } from "@shotgun/hooks/perps"
import { useIsDesktop } from "~/hooks"

import FiltersMenu from "../../_components/FiltersMenu"
import MainTab from "../../../../components/MainTab"
import CopyTradeSheet from "../[address]/_components/CopyTradeSheet"
import BottomMenu, { BottomMenuRoute } from "~/components/BottomMenu"
import Card from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { usePerpsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import CopiersTable from "./CopiersTable"
import FlashBuySheet from "./FlashBuySheet"
import ProtocolsDialog from "./ProtocolsDialog"
import SortPopover from "./SortPopover"
import TraderCard, { SkeletonTraderCard } from "./TraderCard"
import TraderInsights from "./TraderInsights"
import TradersTable from "./TradersTable"

const navItems: BottomMenuRoute[] = [
  { text: "Futures Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
]

const Dashboard = () => {
  const [bottomTab, setBottomTab] = useState("Futures Traders")

  const [{ tier, activeTab, openOrders, protocols, sortBy, sortDir, page, pageSize }, setParams] =
    usePerpsParams()

  const isDesktop = useIsDesktop()

  const filters = usePerpsStore((s) => s.filters)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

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
    { enabled: Boolean(activeTab === "discovery") }
  )

  const traderInsightsQuery = useTraderInsightsQuery(
    apiBaseUrl,
    { tier, protocols, filters: Object.values(filters).filter((filter) => filter.isActive) },
    { enabled: activeTab === "discovery" }
  )

  if (isDesktop)
    return (
      <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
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
              <FlashBuySheet />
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
                  <TraderInsights query={traderInsightsQuery} />
                </Card>
              </div>
            </>
          ) : (
            <FeatureEnabled featureFlag="QA_TESTING">
              <CopiersTable />
            </FeatureEnabled>
          )}
        </div>
      </div>
    )

  return (
    <div className="flex size-full flex-col">
      <div className="flex items-center justify-end border-b border-border-background px-3 py-[10px]">
        <div className="flex">
          <SortPopover />
          <ProtocolsDialog />
        </div>
      </div>

      {bottomTab === "Futures Traders" ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3">
          {tradersQuery.isLoading
            ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
            : tradersQuery.data?.response.map((trader, index) => (
                <TraderCard key={index} data={trader} />
              ))}
        </div>
      ) : (
        <TraderInsights query={traderInsightsQuery} />
      )}

      <BottomMenu navItems={navItems} initialState={[bottomTab, setBottomTab]} />
    </div>
  )
}

export default Dashboard
