import { useQuery } from '@tanstack/react-query'

import { MarketToken, Tier } from '../../types'
import handleApiResponse from '../../utils/api'
import { apiBaseUrl } from '../../hooks/useCurrenciesApi'
import { MarketKeys } from '../../constants/markets'
import { queryKeys } from '../overview/queryKeys'

export type FRStats = {
  [key in MarketKeys]?: {
    value: number
    change_24h: number
  }
}

export type FREntry = {
  token: MarketToken
  stats: FRStats
}

type ApiResponse = {
  data: FREntry[]
  total: number
}

export type FRTimeSeriesArgs = {
  market: MarketKeys
  token: string
  tier: Tier
}

const useFRTimeSeriesQuery = (args: FRTimeSeriesArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.openInterestTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest/timeseries`)

      url.searchParams.append('market', args.market.toString())
      url.searchParams.append('token', args.token.toString())
      url.searchParams.append('tier', args.tier.toString())
      // url.searchParams.append('side', 'SHORT')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFRTimeSeriesQuery
