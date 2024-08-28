import { useQuery } from '@tanstack/react-query'

import { Tier } from '../../types'
import handleApiResponse from '../../utils/api'
import { queryKeys } from '../overview/queryKeys'
import { MarketKeys } from '../../constants/markets'
import { apiBaseUrl } from '../../hooks/useCurrenciesApi'
import { TimeSeriesEvent, TimeSeriesResponse } from '../../types/timeSeries'

export type FRTimeSeries = {
  timeseries: TimeSeriesResponse
  events: TimeSeriesEvent
}

export type FRTimeSeriesArgs = {
  protocol: MarketKeys
  token: string
  tier: Tier
}

const useFRTimeSeriesQuery = (args: FRTimeSeriesArgs) => {
  return useQuery<FRTimeSeries>({
    queryKey: queryKeys.fundingRateTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate/timeseries`)

      url.searchParams.append('protocol', args.protocol.toString())
      url.searchParams.append('token', args.token.toString())
      url.searchParams.append('tier', args.tier.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFRTimeSeriesQuery
