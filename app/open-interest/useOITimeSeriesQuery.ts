import { useQuery } from '@tanstack/react-query'

import { Tier } from '../../types'
import handleApiResponse from '../../utils/api'
import { queryKeys } from '../overview/queryKeys'
import { MarketKeys } from '../../constants/markets'
import { apiBaseUrl } from '../../hooks/useCurrenciesApi'
import { TimeSeriesEvent, TimeSeriesResponse } from '../../types/timeSeries'

export type OITimeSeries = {
  timeseries: TimeSeriesResponse
  events: TimeSeriesEvent
}

export type OITimeSeriesArgs = {
  protocol: MarketKeys
  token: string
  side: 'SHORT' | 'LONG' | 'BOTH'
  tier: Tier
}

const useOITimeSeriesQuery = (args: OITimeSeriesArgs) => {
  return useQuery<OITimeSeries>({
    queryKey: queryKeys.openInterestTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest/timeseries`)

      url.searchParams.append('protocol', args.protocol.toString())
      url.searchParams.append('token', args.token.toString())
      url.searchParams.append('tier', args.tier.toString())
      url.searchParams.append('side', args.side)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useOITimeSeriesQuery
