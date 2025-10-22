"use client"

import { TrendingUp, Zap } from "lucide-react"

import useSpotQueryState from "../spot/_hooks/useSpotQueryState"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import FiltersSheet from "../perps/_components/FiltersSheet"
import SpotTable from "../spot/_components/SpotTable"
import TrendingTokensInsights from "../spot/_components/TrendingTokensInsights"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "~/components/ui/Drawer"

import { SPOT_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { ChainKeys } from "@shotgun/types/chains"
import { useSpotStore } from "@shotgun/zustand"

import { spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FiltersMenu from "./FiltersMenu"

const SpotTradersPage = () => {
  const [{ sortBy, sortDir, tier, page, pageSize, topTraders, kolTraders }] = useSpotQueryState()

  const isDesktop = useIsDesktop()

  const filters = useSpotStore((s) => s.filters)
  const { resetPagination, resetFilters, setFilter } = useSpotStore((s) => s.actions)

  const spotQuery = useSpotsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    limit: pageSize,
    offset: pageSize * page,
    sortBy,
    tier,
    sortDir,
    filters,
    traderAddresses: undefined,
    topTraders,
    kolTraders,
  })

  if (isDesktop) {
    return (
      <div className="flex min-h-0 flex-1 gap-3">
        <SpotTable query={spotQuery} />

        <div className="flex h-full w-[363px] shrink-0 flex-col gap-3">
          <FiltersMenu
            filters={filters}
            resetPagination={resetPagination}
            resetFilters={resetFilters}
            defaults={SPOT_FILTERS_DEFAULTS}
            setFilter={setFilter}
          />

          <Card title="Insights" className="flex min-h-0 flex-1 flex-col">
            <CardHeader className="py-3.5!">
              <CardTitle>
                <TrendingUp className="stroke-foreground-tertiary size-4" />
                Trending Tokens <span className="text-foreground-tertiary">24h</span>
              </CardTitle>
            </CardHeader>
            <TrendingTokensInsights />
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b p-3 lg:p-0">
        <p className="text-base font-medium">Top Traders</p>

        <div className="flex">
          <FeatureEnabled featureFlag="QA_TESTING">
            <div className="p-2">
              <Zap size={16} />
            </div>
          </FeatureEnabled>

          {/* <SortDrawer /> */}

          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon">
                <TrendingUp className="stroke-foreground-tertiary size-4" />
              </Button>
            </DrawerTrigger>
            <DrawerContent className="h-[calc(100dvh-30%)]">
              <DrawerTitle className="flex items-center gap-2 border-b px-4 py-3.5">
                <TrendingUp />
                Trending Tokens
                <span className="text-foreground-tertiary">24h</span>
              </DrawerTitle>

              <TrendingTokensInsights />
            </DrawerContent>
          </Drawer>

          <FiltersSheet
            filters={filters}
            resetPagination={resetPagination}
            defaults={SPOT_FILTERS_DEFAULTS}
            resetFilters={resetFilters}
            setFilter={setFilter}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-auto p-2">
        <SpotTable query={spotQuery} />
      </div>
    </div>
  )
}

export default SpotTradersPage
