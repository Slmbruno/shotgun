import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from './../useCurrenciesApi'
import { MarketKeys } from '../../constants/markets'
import { queryKeys } from '../../constants/queryKeys'
import handleApiResponse from '../../utils/api'
import { SortDir, StatsKeys, Tier, TraderStats } from '../../types'
import { Filter } from '../../constants/filters'

interface ApiResponse {
  response: TraderStats[]
  total: number
}

//TODO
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
  protocols: MarketKeys[],
  filters: Filter[],
  pagination: Pagination,
  hasOpenTrade?: boolean,
  traderAddresses?: string[]
) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.traders(
      tier,
      sortBy,
      sortDir,
      offset,
      limit,
      protocols,
      filters,
      traderAddresses,
      hasOpenTrade
    ),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/tier_stats`)

      url.searchParams.append('tier', tier)
      url.searchParams.append('sort_direction', sortDir)
      url.searchParams.append('limit', limit.toString())
      if (protocols.length > 0) {
        protocols.forEach((protocol) => url.searchParams.append('protocols', protocol))
      }
      if (traderAddresses && traderAddresses.length > 0) {
        traderAddresses.forEach((address) =>
          url.searchParams.append('traders_address_list', address)
        )
      }
      if (hasOpenTrade) url.searchParams.append('has_open_trade', hasOpenTrade.toString())
      if (sortBy) url.searchParams.append('sort_by', sortBy)

      const res = await fetch(`${url.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stats_filters: filters, pagination }),
      })

      return handleApiResponse(res)
    },
  })
}

export default useTradersQuery
