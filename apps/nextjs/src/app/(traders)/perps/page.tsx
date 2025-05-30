"use client"

import React, { useMemo } from "react"
import { Sparkles } from "lucide-react"

import usePerpsQueryState from "./_hooks/usePerpsQueryState"
import { useTraderInsightsQuery, useTradersQuery } from "@shotgun/hooks/perps"

import FiltersMenu from "../_components/FiltersMenu"
import { PerpsTable, TraderInsights } from "./_components"
import FiltersSheet from "./_components/FiltersSheet"
import FlashBuySheet from "./_components/FlashBuySheet"
import InsightsDrawer from "./_components/InsightsDrawer"
import PerpsCard, { SkeletonTraderCard } from "./_components/PerpsCard"
import SortDrawer from "./_components/SortDrawer"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { usePerpsStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const PerpsPage = () => {
  const [{ tier, openOrders, protocols, sortBy, sortDir, page, pageSize }] = usePerpsQueryState()

  const isDesktop = useIsDesktop()

  const filters = usePerpsStore((s) => s.filters)
  const { resetFilters } = usePerpsStore((s) => s.actions)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

  const activeProtocols = useMemo(() => {
    let isAggregated = true

    for (const protocol of envEnabledProtocols) {
      if (!protocols.includes(protocol)) {
        isAggregated = false
        break
      }
    }

    return isAggregated ? [] : protocols
  }, [protocols])

  const insightsQuery = useTraderInsightsQuery(perpsApiBaseUrl, { tier, protocols, filters })

  const perpsQuery = useTradersQuery(perpsApiBaseUrl, {
    tier,
    page,
    sortBy,
    sortDir,
    protocols: activeProtocols,
    traderAddresses: [],
    limit: pageSize,
    offset: pageSize * page,
    hasOpenTrade: openOrders,
    filters,
  })

  if (isDesktop) {
    return (
      <div className="max-w-container mx-auto flex size-full flex-col gap-2 px-6 pt-2 pb-6">
        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex items-center justify-between">
            <h2 className="text-muted-foreground text-base font-semibold">Trader Discovery</h2>
            <FlashBuySheet />
          </div>
        </FeatureEnabled>

        <h1 className="py-3 text-2xl">Discover Top Traders</h1>

        <div className="flex min-h-0 flex-1 gap-3">
          <PerpsTable query={perpsQuery} />

          <div className="flex h-full w-[363px] shrink-0 flex-col gap-3">
            {/* <Card title="Filters" className="flex min-h-0 flex-1 flex-col">
              <CardHeader>
                <CardTitle>
                  <Filter className="stroke-muted-foreground size-4" />
                  Filters
                </CardTitle>
              </CardHeader> */}

            <FiltersMenu
              defaults={PERPS_FILTERS_DEFAULTS}
              filters={filters}
              setFilters={setFilters}
              resetPagination={resetPagination}
              resetFilters={resetFilters}
            />
            {/* </Card> */}

            <Card title="Insights" className="min-h-0 flex-1">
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
      <div className="border-border flex items-center justify-between border-b p-2 lg:p-0">
        <p className="p-2 font-medium">Perps Discovery</p>

        <div className="flex gap-2">
          <InsightsDrawer />

          <FeatureEnabled featureFlag="QA_TESTING">
            <FlashBuySheet />
          </FeatureEnabled>

          <SortDrawer />

          <FiltersSheet
            filters={filters}
            setFilters={setFilters}
            resetPagination={resetPagination}
            defaults={PERPS_FILTERS_DEFAULTS}
            resetFilters={resetFilters}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-auto">
        {perpsQuery.isLoading
          ? Array.from({ length: 10 }).map((_, index) => <SkeletonTraderCard key={index} />)
          : perpsQuery.data?.response.map((trader, index) => (
              <PerpsCard key={index} data={trader} />
            ))}
      </div>
    </div>
  )
}

export default PerpsPage
