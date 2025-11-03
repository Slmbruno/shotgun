"use client"

import React from "react"
import { Info, Sparkles } from "lucide-react"

import usePerpsQueryState from "../perps/_hooks/usePerpsQueryState"
import { useTraderInsightsQuery, useTradersQuery } from "@shotgun/hooks/perps"

import { PerpsTable, TraderInsights } from "../perps/_components"
import FiltersSheet from "../perps/_components/FiltersSheet"
import FlashBuySheet from "../perps/_components/FlashBuySheet"
import InsightsDrawer from "../perps/_components/InsightsDrawer"
import SortDrawer from "../perps/_components/SortDrawer"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { usePerpsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FiltersMenu from "./FiltersMenu"

const PerpsTraders = () => {
  const [{ tier, openOrders, protocols, sortBy, sortDir, page, pageSize }] = usePerpsQueryState()

  const isDesktop = useIsDesktop()

  const filters = usePerpsStore((s) => s.filters)
  const { resetPagination, resetFilters, setFilter } = usePerpsStore((s) => s.actions)

  const insightsQuery = useTraderInsightsQuery(apiBaseUrl, { tier, protocols, filters })

  const perpsQuery = useTradersQuery(apiBaseUrl, {
    tier,
    page,
    sortBy,
    sortDir,
    protocols,
    limit: pageSize,
    offset: pageSize * page,
    hasOpenTrade: openOrders,
    filters,
  })

  if (isDesktop) {
    return (
      <div className="flex min-h-0 flex-1 gap-3">
        <PerpsTable query={perpsQuery} />

        <div className="flex h-full w-[363px] shrink-0 flex-col gap-3">
          {/* <Card title="Filters" className="flex min-h-0 flex-1 flex-col">
              <CardHeader>
                <CardTitle>
                  <Filter className="stroke-foreground-tertiary size-4" />
                  Filters
                </CardTitle>
              </CardHeader> */}

          <FiltersMenu
            defaults={PERPS_FILTERS_DEFAULTS}
            filters={filters}
            resetPagination={resetPagination}
            resetFilters={resetFilters}
            setFilter={setFilter}
          />
          {/* </Card> */}

          <Card title="Insights" className="flex min-h-0 flex-1 flex-col">
            <CardHeader className="py-3.5!">
              <CardTitle>
                <Sparkles className="stroke-foreground-tertiary size-4" />
                Insights
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="size-3 opacity-60" />
                  </TooltipTrigger>
                  <TooltipContent className="flex max-w-[330px] flex-col gap-1">
                    <p>
                      Trader insights breakdown and their average performance - Long VS Short. Not
                      considering Hyperliquid.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </CardTitle>
            </CardHeader>
            <TraderInsights query={insightsQuery} />
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-[52px] items-center justify-between border-b p-3 lg:p-0">
        <p className="text-base font-medium">Top Traders</p>

        <div className="flex">
          <InsightsDrawer />

          <FeatureEnabled featureFlag="QA_TESTING">
            <FlashBuySheet />
          </FeatureEnabled>

          <SortDrawer />

          <FiltersSheet
            filters={filters}
            resetPagination={resetPagination}
            defaults={PERPS_FILTERS_DEFAULTS}
            resetFilters={resetFilters}
            setFilter={setFilter}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-auto p-2">
        <PerpsTable query={perpsQuery} />
      </div>
    </div>
  )
}

export default PerpsTraders
