import { useQuery } from '@tanstack/react-query'

import { MarketToken } from '../../types'
import handleApiResponse from '../../utils/api'
import { queryKeys } from '../overview/queryKeys'
import { MarketKeys } from '../../constants/markets'
import { apiBaseUrl } from '../../hooks/useCurrenciesApi'

export type FREntry = {
  token: MarketToken
  stats: { [key in MarketKeys]?: number }
}

export type FRArgs = {
  offset: number
  limit: number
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
      // url.searchParams.append('side', 'SHORT')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFRQuery
