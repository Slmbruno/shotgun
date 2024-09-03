import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'
import { ProtocolKeys } from '../../constants/markets'
import { AggregationType, MarketGlobalStats } from '../../types'

export type GlobalStatsQueryArgs = {
  aggregatedBy: AggregationType
  tokens: string[]
  protocols: ProtocolKeys[]
}

const useGlobalStatsAggregatedQuery = (args: GlobalStatsQueryArgs) => {
  const pairsParam = args.tokens.length > 0 ? `&pairs=${args.tokens.join(`&pairs=`)}` : ''
  const protocolsParam =
    args.protocols.length > 0 ? `&protocols=${args.protocols.join(`&protocols=`)}` : ''

  return useQuery<MarketGlobalStats[]>({
    queryKey: queryKeys.globalStatsAggregated(args),
    queryFn: async () =>
      await fetch(
        `${apiBaseUrl}/markets/global_stats_aggregated?aggregate_by=${args.aggregatedBy}${protocolsParam}${pairsParam}`
      ).then((res) => {
        if (!res.ok) {
          throw new Error('Network response was not ok')
        }

        return res.json()
      }),
  })
}

export default useGlobalStatsAggregatedQuery
