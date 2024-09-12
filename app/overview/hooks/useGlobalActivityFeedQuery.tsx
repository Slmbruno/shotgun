import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../queryKeys'
import { MarketToken } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { ProtocolKeys } from '../../../constants/protocols'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

//TODO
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
  protocol: ProtocolKeys
  is_long: boolean
  is_open: boolean
  is_close: boolean
  is_limit_order: boolean
  average_price: number
  realised_pnl: number | null
}

const useGlobalActivityFeedQuery = (
  limit: number,
  protocol: ProtocolKeys | null,
  isOpen?: boolean
) => {
  return useQuery<ActivityFeed[]>({
    queryKey: queryKeys.globalActivityFeed(limit, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/global-activity-feed`)

      url.searchParams.append('limit', limit.toString())
      if (protocol) url.searchParams.append('protocol', protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: isOpen,
  })
}

export default useGlobalActivityFeedQuery
