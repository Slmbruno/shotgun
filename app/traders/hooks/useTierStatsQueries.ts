import { useQueries } from '@tanstack/react-query'

import { Tier, TierStats } from '../../../types'
import { MarketKeys } from '../../../constants/markets'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useTierStatsQueries = (traderAddress: string, protocol: MarketKeys | null) => {
  return useQueries({
    queries: Object.values(Tier).map((tier) => ({
      queryKey: queryKeys.traderTierStats(traderAddress, tier, protocol),
      queryFn: async () => {
        const res = await fetch(
          `${apiBaseUrl}/v1/traders/${traderAddress}/tier_stats?protocol=${protocol}&tier=${tier}`
        ).then(async (res) => {
          if (!res.ok) {
            return null
          }

          return res.json()
        })

        return res as TierStats
      },
      enabled: Boolean(traderAddress) && Boolean(protocol),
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
