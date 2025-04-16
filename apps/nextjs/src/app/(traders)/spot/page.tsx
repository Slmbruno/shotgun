"use client"

import { Filter, Zap } from "lucide-react"

import useSpotQueryState from "./_hooks/useSpotQueryState"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import FiltersMenu from "../_components/FiltersMenu"
import FiltersSheet from "../perps/_components/FiltersSheet"
import FlashBuySheet from "../perps/_components/FlashBuySheet"
import SpotCard, { SkeletonSpotCard } from "./_components/SpotCard"
import SpotTable from "./_components/SpotTable"
import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { SPOT_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { ChainKeys } from "@shotgun/types/chains"
import { useSpotStore } from "@shotgun/zustand"

import { spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const SpotTradersPage = () => {
  const [{ tab, sortBy, sortDir, tier, page, pageSize }, setParams] = useSpotQueryState()

  const isDesktop = useIsDesktop()

  const filters = useSpotStore((s) => s.filters)
  const { setFilters, resetPagination } = useSpotStore((s) => s.actions)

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
      <div className="flex size-full flex-col gap-3 px-6 pt-2 pb-6">
        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex items-center justify-between">
            <h2 className="text-muted-foreground text-base font-semibold">Trader Discovery</h2>
            <FlashBuySheet />
          </div>
        </FeatureEnabled>

        <div className="flex min-h-0 flex-1 gap-2">
          <SpotTable query={spotQuery} />

          <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
            <Card title="Filters" className="min-h-0 flex-1">
              <CardHeader>
                <CardTitle>
                  <Filter className="stroke-muted-foreground size-3" />
                  Filters
                </CardTitle>
              </CardHeader>

              <FiltersMenu
                filters={filters}
                setFilters={setFilters}
                resetPagination={resetPagination}
                defaults={SPOT_FILTERS_DEFAULTS}
              />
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
          <SelectTrigger size="sm" className="border-none">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="discovery">Spot Discovery</SelectItem>
            <SelectItem value="favorites">Spot Favorites</SelectItem>
          </SelectContent>
        </Select>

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
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
        {spotQuery.isLoading
          ? Array.from({ length: 10 }).map((_, index) => <SkeletonSpotCard key={index} />)
          : spotQuery.data?.response.map((trader, index) => <SpotCard key={index} data={trader} />)}
      </div>
    </div>
  )
}

export default SpotTradersPage
