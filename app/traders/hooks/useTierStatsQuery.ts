import { useQuery } from '@tanstack/react-query'

import { Tier, TierStats } from '../../../types'
import { MarketKeys } from '../../../constants/markets'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useTierStatsQuery = (traderAddress: string, protocol: MarketKeys | null, tier: Tier) => {
  return useQuery({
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
  })
}

export default useTierStatsQuery
