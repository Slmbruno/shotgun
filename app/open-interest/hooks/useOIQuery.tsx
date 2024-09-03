import { useQuery } from '@tanstack/react-query'

import { OIEntry, Side } from '../types'
import { ExchangeType } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

type ApiResponse = {
  data: OIEntry[]
  total: number
}

export type OIArgs = {
  offset: number
  limit: number
  side: Side
  exchange: ExchangeType
  protocols: ProtocolKeys[]
}

const useOIQuery = (args: OIArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.openInterest(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest`)

      url.searchParams.append('offset', args.offset.toString())
      url.searchParams.append('limit', args.limit.toString())
      url.searchParams.append('side', args.side.toString())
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

export default useOIQuery
