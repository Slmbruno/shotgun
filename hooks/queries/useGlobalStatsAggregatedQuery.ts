import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'
import { MarketKeys } from '../../constants/markets'
import { AggregationType, MarketGlobalStats } from '../../types'

// type ApiResponse = {
//   aggreagte_by: string
//   response: MarketGlobalStats[]
// }

const useGlobalStatsAggregatedQuery = (
  aggregatedBy: AggregationType,
  tokens: string[],
  protocols: MarketKeys[]
) => {
  const pairsParam = tokens.length > 0 ? `&pairs=${tokens.join(`&pairs=`)}` : ''
  const protocolsParam = protocols.length > 0 ? `&protocols=${protocols.join(`&protocols=`)}` : ''

  return useQuery<MarketGlobalStats[]>({
    queryKey: queryKeys.globalStatsAggregated(aggregatedBy, protocols, tokens),
    queryFn: async () =>
      await fetch(
        `${apiBaseUrl}/markets/global_stats_aggregated?aggregate_by=${aggregatedBy}${protocolsParam}${pairsParam}`
      )
        .then((res) => {
          if (!res.ok) {
            throw new Error('Network response was not ok')
          }

          return res.json()
        })
        .then((data) => data.response as MarketGlobalStats[]),
  })
}

export default useGlobalStatsAggregatedQuery
