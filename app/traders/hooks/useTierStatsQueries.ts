import { useQueries } from "@tanstack/react-query"

import { ProtocolKeys } from "../../../constants/protocols"
import { queryKeys } from "../../../constants/queryKeys"
import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { Tier, TierStats } from "../../../types"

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

        const res = await fetch(url.toString()).then(async (res) => {
          if (!res.ok) {
            return null
          }

          return res.json()
        })

        return res as TierStats
      },
    })),
    combine: (result) => ({
      isLoading: result.some((query) => query.isLoading),
      data: result.reduce(
        (acc, query) => {
          if (!query.data?.tier) return { ...acc }

          return { ...acc, [query.data?.tier]: query.data }
        },
        {} as { [key in Tier]?: TierStats }
      ),
    }),
  })
}

export default useTierStatsQueries
