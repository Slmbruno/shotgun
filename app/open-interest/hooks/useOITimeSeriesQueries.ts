import { useQueries } from '@tanstack/react-query'

import { Side } from '../types'
import { Tier } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/protocols'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { EventsTimeSeries } from '../../../types/timeSeries'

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

        return {
          data: await handleApiResponse(res),
          protocol,
        } as {
          data: EventsTimeSeries | undefined
          protocol: ProtocolKeys
        }
      },
    })),
    combine: (res) => {
      const combinedData = res.map((query) => {
        if (!query.data) return undefined

        return {
          data: query.data,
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

export default useOITimeSeriesQueries
