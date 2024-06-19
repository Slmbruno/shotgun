import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'
import { AggregationType, AvgTraderStats } from '../../types'
import { MARKETS, MarketKeys } from '../../constants/markets'

const useAvgTraderStatsAggregatedQuery = (
  aggregatedBy: AggregationType,
  selectedTokens: string[],
  selectedProtocols: MarketKeys[]
) => {
  const protocols =
    selectedProtocols.length === 0 ? (Object.keys(MARKETS) as MarketKeys[]) : selectedProtocols

  const protocolsParam = `${protocols.join(`&protocols=`)}`
  const pairsParam = selectedTokens.length > 0 ? `&pairs=${selectedTokens.join(`&pairs=`)}` : ''

  return useQuery<AvgTraderStats[]>({
    queryKey: queryKeys.avgTraderStatsAggregated(aggregatedBy, selectedProtocols, selectedTokens),
    queryFn: async () =>
      await fetch(
        `${apiBaseUrl}/v1/markets/avg_trader_stats_aggregated?protocols=${protocolsParam}${pairsParam}&aggregate_by=${aggregatedBy}`
      ).then((res) => {
        if (!res.ok) {
          throw new Error('Network response was not ok')
        }

        return res.json()
      }),
  })
}

export default useAvgTraderStatsAggregatedQuery
