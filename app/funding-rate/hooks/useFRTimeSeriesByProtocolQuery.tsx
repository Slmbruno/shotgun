import { useQueries } from '@tanstack/react-query'

import { Tier } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { EventsTimeSeries } from '../../../types/timeSeries'

export type FRTimeSeriesByProtocolArgs = {
  protocols: ProtocolKeys[]
  token: string | null
  tier: Tier
}

const useFRTimeSeriesByProtocolQuery = (args: FRTimeSeriesByProtocolArgs) => {
  return useQueries({
    queries: args.protocols.slice(0, 10).map((protocol) => ({
      queryKey: queryKeys.fundingRateTimeSeriesByProtocol({ ...args, protocols: [protocol] }),
      queryFn: async () => {
        const url = new URL(`${apiBaseUrl}/funding-rate/timeseries`)

        url.searchParams.append('protocol', protocol.toString())
        url.searchParams.append('tier', args.tier.toString())
        args.token && url.searchParams.append('token', args.token.toString())

        const res = await fetch(url.toString())

        return {
          data: await handleApiResponse(res),
          protocol,
        } as {
          data: EventsTimeSeries | undefined
          protocol: ProtocolKeys
        }
      },
      enabled: args.token !== null,
    })),
    combine: (res) => {
      const combinedData = res.map((query) => {
        if (!query.data) return undefined

        return {
          data: query.data.data,
          token: query.data.protocol,
        }
      })

      return {
        isLoading: res.some((query) => query.isLoading),
        data: combinedData,
      }
    },
  })
}
export default useFRTimeSeriesByProtocolQuery
