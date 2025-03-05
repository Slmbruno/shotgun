"use client"

import Head from "next/head"
import { Filter } from "lucide-react"

import useSpotQueryState from "./_hooks/useSpotQueryState"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import FiltersMenu from "../_components/FiltersMenu"
import FlashBuySheet from "../perps/_components/FlashBuySheet"
import SpotTable from "./_components/SpotTable"
import Card from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { SPOT_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { useSpotStore } from "@shotgun/zustand"

import { spotApiBaseUrl } from "~/constants"

const SpotTradersPage = () => {
  const [{ sortBy, sortDir, page, pageSize }] = useSpotQueryState()

  const filters = useSpotStore((s) => s.filters)
  const { setFilters, resetPagination } = useSpotStore((s) => s.actions)

  const spotQuery = useSpotsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    limit: pageSize,
    offset: pageSize * page,
    sortBy,
    tier: Tier.WEEK,
    sortDir,
    filters: Object.values(filters).filter((filter) => filter.isActive),
    traderAddresses: undefined,
  })

  // const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  // useEffect(() => {
  //   cleanupLastSeen()
  // }, [cleanupLastSeen])

  return (
    <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
      <Head>
        <title>Spot Traders</title>
      </Head>

      <FeatureEnabled featureFlag="QA_TESTING">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-muted-foreground">Trader Discovery</h2>
          <FlashBuySheet />
        </div>
      </FeatureEnabled>

      <div className="flex min-h-0 flex-1 gap-2">
        <SpotTable query={spotQuery} />

        <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
          <Card title="Filters" className="min-h-0 flex-1" Icon={Filter}>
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

export default SpotTradersPage
