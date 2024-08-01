import { useQuery } from '@tanstack/react-query'

import { MarketToken, Tier } from '../../types'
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

export type OITimeSeriesArgs = {
  protocol: MarketKeys
  pair: string
  tier: Tier
}

const useOITimeSeriesQuery = (args: OITimeSeriesArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.openInterestTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest/timeseries`)

      url.searchParams.append('protocol', args.protocol.toString())
      url.searchParams.append('pair', args.pair.toString())
      url.searchParams.append('tier', args.tier.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useOITimeSeriesQuery
