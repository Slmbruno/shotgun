"use client"

import { useEffect } from "react"
import Head from "next/head"
import { Filter } from "lucide-react"
import { parseAsInteger, parseAsStringEnum, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useSpotStatsQuery } from "@shotgun/hooks/spot"

import FiltersMenu from "../_components/FiltersMenu"
import FlashBuySheet from "../perps/_components/FlashBuySheet"
import SpotTable, { sortByArray } from "./_components/SpotTable"
import mockdata from "./_components/SpotTable/mockdata.json"
import Card from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { SPOT_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { SortDir, Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { useAccountStore, useSpotStore } from "@shotgun/zustand"

import { spotApiBaseUrl } from "~/constants"
import { env } from "~/env"

const SpotTradersPage = () => {
  const [{ tier, sortBy, sortDir, page, pageSize }] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.WEEK),
    pageSize: parseAsInteger.withDefault(30),
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const filters = useSpotStore((s) => s.filters)
  const { setFilters, resetPagination } = useSpotStore((s) => s.actions)

  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const spotQuery = useSpotStatsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    limit: pageSize,
    offset: pageSize * page,
    sortBy,
    tier,
    sortDir,
    filters: Object.values(filters).filter((filter) => filter.isActive),
  })

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  return (
    <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
      <Head>
        <title>Spot Traders</title>
      </Head>

      <FeatureEnabled featureFlag="QA_TESTING">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#C7CDDA]">Trader Discovery</h2>
          <FlashBuySheet />
        </div>
      </FeatureEnabled>

      <div className="flex min-h-0 flex-1 gap-2">
        <SpotTable
          data={env.NEXT_PUBLIC_DEV_ENV === "true" ? spotQuery.data : mockdata}
          isLoading={env.NEXT_PUBLIC_DEV_ENV === "true" ? spotQuery.isLoading : false}
        />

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
