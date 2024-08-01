import { useQuery } from '@tanstack/react-query'

import { MarketToken } from '../../types'
import handleApiResponse from '../../utils/api'
import { apiBaseUrl } from '../../hooks/useCurrenciesApi'
import { MarketKeys } from '../../constants/markets'
import { queryKeys } from '../overview/queryKeys'

export type OIStats = {
  [key in MarketKeys]?: {
    value: number
    change_24h: number
  }
}

export type OIEntry = {
  token: MarketToken
  stats: OIStats
}

type ApiResponse = {
  data: OIEntry[]
  total: number
}

export type OIArgs = {
  offset: number
  limit: number
}

const useOIQuery = (args: OIArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.openInterest(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest`)

      url.searchParams.append('offset', args.offset.toString())
      url.searchParams.append('limit', args.limit.toString())
      // url.searchParams.append('side', 'SHORT')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useOIQuery
