import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import { ProtocolKeys } from '../../constants/markets'
import { queryKeys } from '../../constants/queryKeys'
import { AggregationType, AvgTraderStats } from '../../types'

const useAvgTraderStatsAggregatedQuery = (
  aggregatedBy: AggregationType,
  tokens: string[],
  protocols: ProtocolKeys[]
) => {
  const pairsParam = tokens.length > 0 ? `&pairs=${tokens.join(`&pairs=`)}` : ''
  const protocolsParam = protocols.length > 0 ? `&protocols=${protocols.join(`&protocols=`)}` : ''

  return useQuery<AvgTraderStats[]>({
    queryKey: queryKeys.avgTraderStatsAggregated(aggregatedBy, protocols, tokens),
    queryFn: async () =>
      await fetch(
        `${apiBaseUrl}/markets/avg_trader_stats_aggregated?aggregate_by=${aggregatedBy}${protocolsParam}${pairsParam}`
      ).then((res) => {
        if (!res.ok) {
          throw new Error('Network response was not ok')
        }

        return res.json()
      }),
  })
}

export default useAvgTraderStatsAggregatedQuery
