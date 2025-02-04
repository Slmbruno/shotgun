import { useQueries } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { Tier, TierStats } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useTierStatsQueries = (traderAddress: string, protocol: ProtocolKeys | null) => {
  return useQueries({
    queries: Object.values(Tier).map((tier) => ({
      queryKey: queryKeys.traderTierStats(traderAddress, tier, protocol),
      queryFn: async () => {
        const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/tier_stats`)

        if (protocol) {
          url.searchParams.append("protocol", protocol)
        }

        url.searchParams.append("tier", tier)

        const res = await fetch(url.toString())

        return handleApiResponse<TierStats>(res)
      },
    })),
    combine: (result) => ({
      isLoading: result.some((query) => query.isLoading),
      data: result.reduce(
        (acc, query) => {
          if (!query.data?.tier) return { ...acc }

          return { ...acc, [query.data.tier]: query.data }
        },
        {} as Partial<Record<Tier, TierStats>>
      ),
    }),
  })
}

export default useTierStatsQueries
