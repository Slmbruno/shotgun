import { useQueries } from '@tanstack/react-query'

import { Side } from '../types'
import { Tier } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { TimeSeriesEvent, TimeSeriesResponse } from '../../../types/timeSeries'

export type OITimeSeries = {
  timeseries: TimeSeriesResponse
  events: TimeSeriesEvent
}

export type OITimeSeriesArgs = {
  protocols: ProtocolKeys[]
  token: string
  side: Side
  tier: Tier
}

const useOITimeSeriesQueries = (args: OITimeSeriesArgs) => {
  return useQueries({
    queries: args.protocols.map((protocol) => ({
      queryKey: queryKeys.openInterestTimeSeries({ ...args, protocols: [protocol] }),
      queryFn: async () => {
        const url = new URL(`${apiBaseUrl}/open-interest/timeseries`)

        url.searchParams.append('protocol', protocol.toString())
        url.searchParams.append('token', args.token.toString())
        url.searchParams.append('tier', args.tier.toString())
        url.searchParams.append('side', args.side)

        const res = await fetch(url.toString())

        return { data: await handleApiResponse(res), protocol }
      },
    })),
    combine: (res) => ({
      isLoading: res.some((query) => query.isLoading),
      data: res.map((query) =>
        query.data ? { ...query.data, protocol: query.data.protocol } : undefined
      ) as {
        data: OITimeSeries | undefined
        protocol: ProtocolKeys | undefined
      }[], // TODO
    }),
  })
}

export default useOITimeSeriesQueries
