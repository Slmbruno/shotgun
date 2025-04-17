"use client"

import React from "react"
import { Filter, Sparkles } from "lucide-react"

import usePerpsQueryState from "./_hooks/usePerpsQueryState"
import { useTraderInsightsQuery, useTradersQuery } from "@shotgun/hooks/perps"

import FiltersMenu from "../_components/FiltersMenu"
import FavoritesSheet from "../favorites/_components/FavoritesSheet"
import PerpsFavorites from "../favorites/_components/PerpsFavorites"
import { PerpsTable, TraderInsights } from "./_components"
import FiltersSheet from "./_components/FiltersSheet"
import FlashBuySheet from "./_components/FlashBuySheet"
import InsightsDrawer from "./_components/InsightsDrawer"
import PerpsCard, { SkeletonTraderCard } from "./_components/PerpsCard"
import SortDrawer from "./_components/SortDrawer"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { usePerpsStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const PerpsPage = () => {
  const [{ tab, tier, openOrders, protocols, sortBy, sortDir, page, pageSize }, setParams] =
    usePerpsQueryState()

  const isDesktop = useIsDesktop()

  const filters = usePerpsStore((s) => s.filters)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

  const insightsQuery = useTraderInsightsQuery(perpsApiBaseUrl, { tier, protocols, filters })
  const perpsQuery = useTradersQuery(perpsApiBaseUrl, {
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

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col gap-3 px-6 pt-2 pb-6">
        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex items-center justify-between">
            <h2 className="text-muted-foreground text-base font-semibold">Trader Discovery</h2>
            <FlashBuySheet />
          </div>
        </FeatureEnabled>

        <div className="flex min-h-0 flex-1 gap-2">
          <PerpsTable query={perpsQuery} />

          <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
            <Card title="Filters" className="flex min-h-0 flex-1 flex-col">
              <CardHeader>
                <CardTitle>
                  <Filter className="stroke-muted-foreground size-4" />
                  Filters
                </CardTitle>
              </CardHeader>

              <FiltersMenu
                defaults={PERPS_FILTERS_DEFAULTS}
                filters={filters}
                setFilters={setFilters}
                resetPagination={resetPagination}
              />
            </Card>

            <Card title="Insights" className="max-h-[501px] min-h-0 flex-1">
              <CardHeader>
                <CardTitle>
                  <Sparkles className="stroke-muted-foreground size-4" />
                  Insights
                </CardTitle>
              </CardHeader>
              <TraderInsights query={insightsQuery} />
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col">
      <div className="border-border-background flex items-center justify-between border-b p-2 lg:p-0">
        <Select
          defaultValue={tab}
          onValueChange={(val) => setParams({ tab: val as "discovery" | "favorites" })}
        >
          <SelectTrigger size="sm" className="border-none!">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="discovery">Perps Discovery</SelectItem>
            <SelectItem value="favorites">Perps Favorites</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex">
          <InsightsDrawer />

          <FeatureEnabled featureFlag="QA_TESTING">
            <FlashBuySheet />
          </FeatureEnabled>

          <SortDrawer />

          {tab === "favorites" ? (
            <FavoritesSheet />
          ) : (
            <FiltersSheet
              filters={filters}
              setFilters={setFilters}
              resetPagination={resetPagination}
              defaults={PERPS_FILTERS_DEFAULTS}
            />
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
        {tab === "favorites" ? (
          <PerpsFavorites />
        ) : (
          <>
            {perpsQuery.isLoading
              ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
              : perpsQuery.data?.response.map((trader, index) => (
                  <PerpsCard key={index} data={trader} />
                ))}
          </>
        )}
      </div>
    </div>
  )
}

export default PerpsPage
