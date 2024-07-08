import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from './../useCurrenciesApi'
import { MarketKeys } from '../../constants/markets'
import { queryKeys } from '../../constants/queryKeys'
import { Filter, SortDir, StatsKeys, Tier, TraderStats } from '../../types'

interface ApiResponse {
  response: TraderStats[]
  total: number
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
  protocols: MarketKeys[],
  filters: Filter[],
  pagination: Pagination
) => {
  const protocolsParam = protocols.length > 0 ? `&protocols=${protocols.join(`&protocols=`)}` : ''

  return useQuery<ApiResponse>({
    queryKey: queryKeys.traders(
      tier,
      sortBy,
      sortDir,
      offset,
      limit,
      hasOpenTrade,
      protocols,
      filters
    ),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/v1/traders/tier_stats?tier=${tier}&has_open_trade=${hasOpenTrade}${
          sortBy ? `&sort_by=${sortBy}` : ''
        }${sortDir ? `&sort_direction=${sortDir}` : ''}&limit=${limit}${protocolsParam}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ stats_filters: filters, pagination }),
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
