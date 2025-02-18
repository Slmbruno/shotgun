"use client"

import React, { useState } from "react"
import { Compass, Crosshair, Filter, User } from "lucide-react"

import usePerpsParams from "../_hooks/usePerpsParams"
import { useTraderInsightsQuery, useTradersQuery } from "@shotgun/hooks/perps"
import { useIsDesktop } from "~/hooks"

import FiltersMenu from "../../_components/FiltersMenu"
import BottomMenu, { BottomMenuRoute } from "~/components/BottomMenu"
import Card from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { usePerpsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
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

  const [{ tier, openOrders, protocols, sortBy, sortDir, page, pageSize }] = usePerpsParams()

  const isDesktop = useIsDesktop()

  const filters = usePerpsStore((s) => s.filters)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

  const tradersQuery = useTradersQuery(apiBaseUrl, {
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

  const traderInsightsQuery = useTraderInsightsQuery(apiBaseUrl, {
    tier,
    protocols,
    filters: Object.values(filters).filter((filter) => filter.isActive),
  })

  if (isDesktop)
    return (
      <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#C7CDDA]">Trader Discovery</h2>
            <FlashBuySheet />
          </div>
        </FeatureEnabled>

        <div className="flex min-h-0 flex-1 gap-2">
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
