import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../queryKeys'
import { MarketToken } from '../../../types'
import { MarketKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

export type ActivityFeed = {
  wallet_address: string
  index_token: MarketToken
  collateral_token: string
  tx_hash: string
  size_delta: number
  collateral_delta: number
  price: number
  funding: number | null
  fee: number
  leverage: number
  type: 'INCREASE' | 'DECREASE' | 'LIQUIDATE' | 'MODIFY_COLLATERAL'
  block_number: number
  block_time: number
  protocol: MarketKeys
  is_long: boolean
  is_open: boolean
  is_close: boolean
  is_limit_order: boolean
  average_price: number
  realised_pnl: number | null
}

const useGlobalActivityFeedQuery = (limit: number) => {
  return useQuery<ActivityFeed[]>({
    queryKey: queryKeys.globalActivityFeed(limit),
    queryFn: async () =>
      await fetch(`${apiBaseUrl}/global-activity-feed?limit=${limit}`).then((res) => {
        if (!res.ok) {
          throw new Error()
        }

        return res.json()
      }),
  })
}

export default useGlobalActivityFeedQuery
