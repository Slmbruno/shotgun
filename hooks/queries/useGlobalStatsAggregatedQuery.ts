import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import handleApiResponse from '../../utils/api'
import { queryKeys } from '../../constants/queryKeys'
import { ProtocolKeys } from '../../constants/markets'
import { AggregationType, MarketGlobalStats } from '../../types'

export type GlobalStatsQueryArgs = {
  tokens: string[]
  protocols: ProtocolKeys[]
  aggregateBy: AggregationType
}

const useGlobalStatsAggregatedQuery = (args: GlobalStatsQueryArgs) => {
  return useQuery<MarketGlobalStats[]>({
    queryKey: queryKeys.globalStatsAggregated(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/markets/avg_trader_stats_aggregated`)

      url.searchParams.append('aggregate_by', args.aggregateBy.toString() || '')
      args.tokens.forEach((protocol) => url.searchParams.append('pairs', protocol))
      args.protocols.forEach((protocol) => url.searchParams.append('protocols', protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGlobalStatsAggregatedQuery
