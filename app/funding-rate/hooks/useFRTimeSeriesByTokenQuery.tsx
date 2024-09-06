import { useQueries } from '@tanstack/react-query'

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

export type FRTimeSeriesByTokenArgs = {
  protocol: ProtocolKeys
  tokens: string[]
  tier: Tier
}

const useFRTimeSeriesByTokenQuery = (args: FRTimeSeriesByTokenArgs) => {
  return useQueries({
    queries: args.tokens.slice(0, 10).map((token) => ({
      queryKey: queryKeys.fundingRateTimeSeriesByToken({ ...args, tokens: [token] }),
      queryFn: async () => {
        const url = new URL(`${apiBaseUrl}/funding-rate/timeseries`)

        url.searchParams.append('token', token.toString())
        url.searchParams.append('tier', args.tier.toString())
        args.protocol && url.searchParams.append('protocol', args.protocol.toString())

        const res = await fetch(url.toString())

        return { data: await handleApiResponse(res), token }
      },
      enabled: args.protocol !== null,
    })),
    combine: (res) => ({
      isLoading: res.some((query) => query.isLoading),
      data: res.map((query) =>
        query.data ? { ...query.data, token: query.data.token } : undefined
      ) as {
        data: FRTimeSeries | undefined
        token: string | undefined
      }[], // TODO
    }),
  })
}
export default useFRTimeSeriesByTokenQuery
