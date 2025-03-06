"use client"

import React from "react"
import { Compass, Filter, Sparkles, Zap } from "lucide-react"

import usePerpsQueryState from "../_hooks/usePerpsQueryState"
import { useTraderInsightsQuery, useTradersQuery } from "@shotgun/hooks/perps"

import FiltersMenu from "../../_components/FiltersMenu"
import Card from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { usePerpsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FiltersSheet from "./FiltersSheet"
import FlashBuySheet from "./FlashBuySheet"
import PerpsTable from "./PerpsTable"
import SortDrawer from "./SortDrawer"
import TraderCard, { SkeletonTraderCard } from "./TraderCard"
import TraderInsights from "./TraderInsights"

const Dashboard = () => {
  const [{ tab, tier, openOrders, protocols, sortBy, sortDir, page, pageSize }, setParams] =
    usePerpsQueryState()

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
    filters,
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
          <PerpsTable query={tradersQuery} />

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
      <div className="flex items-center justify-between border-b border-border-background p-2 lg:p-0">
        <Select
          defaultValue={tab}
          onValueChange={(val) => setParams({ tab: val as "discovery" | "favorites" })}
        >
          <SelectTrigger size="sm" className="border-none">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="discovery">Discovery</SelectItem>
            <SelectItem value="favorites">Favorites</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex">
          <Drawer>
            <DrawerTrigger className="p-2">
              <Sparkles size={16} />
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <Sparkles size={20} />
                <DrawerTitle>Insights</DrawerTitle>
              </DrawerHeader>

              <TraderInsights query={traderInsightsQuery} />
            </DrawerContent>
          </Drawer>

          <div className="p-2">
            <Zap size={16} />
          </div>

          <SortDrawer />

          <FiltersSheet
            filters={filters}
            setFilters={setFilters}
            resetPagination={resetPagination}
            defaults={PERPS_FILTERS_DEFAULTS}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
        {tradersQuery.isLoading
          ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
          : tradersQuery.data?.response.map((trader, index) => (
              <TraderCard key={index} data={trader} />
            ))}
      </div>
    </div>
  )
}

export default Dashboard
