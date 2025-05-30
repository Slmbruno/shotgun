"use client"

import { Zap } from "lucide-react"

import useSpotQueryState from "./_hooks/useSpotQueryState"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import FiltersMenu from "../_components/FiltersMenu"
import FiltersSheet from "../perps/_components/FiltersSheet"
import FlashBuySheet from "../perps/_components/FlashBuySheet"
import SpotCard, { SkeletonSpotCard } from "./_components/SpotCard"
import SpotTable from "./_components/SpotTable"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { SPOT_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { ChainKeys } from "@shotgun/types/chains"
import { useSpotStore } from "@shotgun/zustand"

import { spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const SpotTradersPage = () => {
  const [{ sortBy, sortDir, tier, page, pageSize }] = useSpotQueryState()

  const isDesktop = useIsDesktop()

  const filters = useSpotStore((s) => s.filters)
  const { setFilters, resetPagination, resetFilters } = useSpotStore((s) => s.actions)

  const spotQuery = useSpotsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    limit: pageSize,
    offset: pageSize * page,
    sortBy,
    tier,
    sortDir,
    filters,
    traderAddresses: undefined,
  })

  if (isDesktop) {
    return (
      <div className="max-w-container mx-auto flex size-full flex-col gap-3 px-6 pt-2 pb-6">
        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex items-center justify-between">
            <h2 className="text-muted-foreground text-base font-semibold">Trader Discovery</h2>
            <FlashBuySheet />
          </div>
        </FeatureEnabled>

        <h1 className="py-3 text-2xl">Discover Top Traders</h1>

        <div className="flex min-h-0 flex-1 gap-3">
          <SpotTable query={spotQuery} />

          <div className="flex h-full w-[363px] shrink-0 flex-col gap-3">
            {/* <Card title="Filters" className="flex min-h-0 flex-1 flex-col">
              <CardHeader>
                <CardTitle>
                  <Filter className="stroke-muted-foreground size-3" />
                  Filters
                </CardTitle>
              </CardHeader> */}

            <FiltersMenu
              filters={filters}
              setFilters={setFilters}
              resetPagination={resetPagination}
              resetFilters={resetFilters}
              defaults={SPOT_FILTERS_DEFAULTS}
            />
            {/* </Card> */}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col">
      <div className="border-border flex items-center justify-between border-b p-2 lg:p-0">
        <p className="p-2 font-medium">Spot Discovery</p>

        <div className="flex">
          <FeatureEnabled featureFlag="QA_TESTING">
            <div className="p-2">
              <Zap size={16} />
            </div>
          </FeatureEnabled>

          {/* <SortDrawer /> */}

          <FiltersSheet
            filters={filters}
            setFilters={setFilters}
            resetPagination={resetPagination}
            defaults={SPOT_FILTERS_DEFAULTS}
            resetFilters={resetFilters}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-auto">
        {spotQuery.isLoading
          ? Array.from({ length: 10 }).map((_, index) => <SkeletonSpotCard key={index} />)
          : spotQuery.data?.response.map((trader, index) => <SpotCard key={index} data={trader} />)}
      </div>
    </div>
  )
}

export default SpotTradersPage
