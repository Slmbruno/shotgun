import { useQueries } from '@tanstack/react-query'

import { Tier } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { EventsTimeSeries } from '../../../types/timeSeries'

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

        return {
          data: await handleApiResponse(res),
          token,
        } as {
          data: EventsTimeSeries | undefined
          token: string
        }
      },
      enabled: args.protocol !== null,
    })),
    combine: (res) => {
      const combinedData = res.map((query) => {
        if (!query.data) return undefined

        return {
          data: query.data.data,
          token: query.data.token,
        }
      })

      return {
        isLoading: res.some((query) => query.isLoading),
        data: combinedData,
      }
    },
  })
}
export default useFRTimeSeriesByTokenQuery
