import { useQueries, useQuery } from '@tanstack/react-query'

import { Tier } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { TimeSeriesEvent, TimeSeriesResponse } from '../../../types/timeSeries'

export type FRTimeSeries = {
  timeseries: TimeSeriesResponse
  events: TimeSeriesEvent
}

export type FRTimeSeriesArgs = {
  protocols: ProtocolKeys[]
  token: string | null
  tier: Tier
}

const useFRTimeSeriesQuery = (args: FRTimeSeriesArgs) => {
  return useQueries({
    queries: args.protocols.map((protocol) => ({
      queryKey: queryKeys.fundingRateTimeSeries({ ...args, protocols: [protocol] }),
      queryFn: async () => {
        const url = new URL(`${apiBaseUrl}/funding-rate/timeseries`)

        url.searchParams.append('protocol', protocol.toString())
        url.searchParams.append('tier', args.tier.toString())
        args.token && url.searchParams.append('token', args.token.toString())

        const res = await fetch(url.toString())

        return { data: await handleApiResponse(res), protocol }
      },
      enabled: args.token !== null,
    })),
    combine: (res) => ({
      isLoading: res.some((query) => query.isLoading),
      data: res.map((query) =>
        query.data ? { ...query.data, protocol: query.data.protocol } : undefined
      ) as {
        data: FRTimeSeries | undefined
        protocol: ProtocolKeys | undefined
      }[], // TODO
    }),
  })
}
export default useFRTimeSeriesQuery
