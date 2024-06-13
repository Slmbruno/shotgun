import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../constants/queryKeys'
import { perpetualsApiBaseUrl } from './useCurrenciesApi'
import { MARKETS, MarketKeys } from '../constants/markets'
import { SortDir, StatsKeys, Tier, TraderStats } from '../types'

interface ApiResponse {
  response: TraderStats[]
  total: number
}

enum FilterType {
  GREATER_THAN = 'GT',
  LOWER_THAN = 'LT',
}

export type Filter = {
  filter: string
  type: FilterType
  value: number
}

export type Pagination = {
  protocol: MarketKeys
  current_offset: number
  total_stats: number
}[]

const useTradersQuery = (
  tier: Tier,
  sortBy: StatsKeys | null,
  sortDir: SortDir,
  offset: number,
  limit: number,
  hasOpenTrade: boolean,
  selectedProtocols: MarketKeys[],
  stats_filters: Filter[],
  pagination: Pagination
) => {
  const protocols =
    selectedProtocols.length === 0 ? (Object.keys(MARKETS) as MarketKeys[]) : selectedProtocols
  const protocolsParam = `${protocols.join(`&protocols=`)}`

  return useQuery<ApiResponse>({
    queryKey: queryKeys.traders(
      tier,
      sortBy,
      sortDir,
      offset,
      limit,
      hasOpenTrade,
      selectedProtocols
    ),
    queryFn: async () => {
      const res = await fetch(
        `${perpetualsApiBaseUrl}/v1/traders/tier_stats?protocols=${protocolsParam}&tier=${tier}${
          sortBy ? `&sort_by=${sortBy}` : ''
        }${sortDir ? `&sort_direction=${sortDir}` : ''}&limit=${limit}&has_open_trade=${hasOpenTrade}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ stats_filters, pagination }),
        }
      ).then((res) => {
        if (!res.ok) {
          return { response: [], total: 0 }
        }

        return res.json()
      })

      return res
    },
  })
}

export default useTradersQuery
