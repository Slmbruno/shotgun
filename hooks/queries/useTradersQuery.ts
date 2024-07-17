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
  pagination: Pagination,
  traderAddresses?: string[]
) => {
  const protocolsParam = protocols.length > 0 ? `&protocols=${protocols.join(`&protocols=`)}` : ''
  const traderAddressesParam =
    traderAddresses && traderAddresses.length > 0
      ? `&traders_address_list=${traderAddresses.join(`&traders_address_list=`)}`
      : ''

  return useQuery<ApiResponse>({
    queryKey: queryKeys.traders(
      tier,
      sortBy,
      sortDir,
      offset,
      limit,
      hasOpenTrade,
      protocols,
      filters,
      traderAddressesParam
    ),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/traders/tier_stats?tier=${tier}&has_open_trade=${hasOpenTrade}${
          sortBy ? `&sort_by=${sortBy}` : ''
        }${sortDir ? `&sort_direction=${sortDir}` : ''}&limit=${limit}${protocolsParam}${traderAddressesParam}`,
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
