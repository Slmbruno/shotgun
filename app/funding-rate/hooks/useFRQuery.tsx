import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { ExchangeType, MarketToken } from '../../../types'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

export type FREntry = {
  token: MarketToken
  stats: { [key in ProtocolKeys]?: number }
}

export type FRArgs = {
  offset: number
  limit: number
  exchange: ExchangeType
  protocols: ProtocolKeys[]
}

type ApiResponse = {
  data: FREntry[]
  total: number
}

const useFRQuery = (args: FRArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.fundingRate(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate`)

      url.searchParams.append('offset', args.offset.toString())
      url.searchParams.append('limit', args.limit.toString())
      url.searchParams.append('exchange', args.exchange.toString())

      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ protocols: args.protocols }),
      })

      return handleApiResponse(res)
    },
  })
}

export default useFRQuery
