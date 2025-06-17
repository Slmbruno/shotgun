import { useQueries } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { Side } from "@shotgun/types/open-interest"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { EventsTimeSeries } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type OITimeSeriesArgs = {
  protocols: PerpsProtocolKeys[]
  token: string
  tier: Tier
  side?: Side
}

const useOITimeSeriesQueries = (baseUrl: string, args: OITimeSeriesArgs) => {
  const { protocols, token, tier, side = "BOTH" } = args

  return useQueries({
    queries: protocols.map((protocol) => ({
      queryKey: queryKeys.openInterestTimeSeries({ ...args, protocols: [protocol] }),
      queryFn: async () => {
        const url = new URL(`${baseUrl}/open-interest/timeseries`)

        url.searchParams.append("protocol", protocol.toString())
        url.searchParams.append("token", token.toString())
        url.searchParams.append("tier", tier.toString())
        url.searchParams.append("side", side)

        const res = await fetch(url.toString())

        return {
          data: await handleApiResponse(res),
          protocol,
        } as {
          data: EventsTimeSeries | undefined
          protocol: PerpsProtocolKeys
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
        data: combinedData.filter(
          (entry) => Object.keys(entry?.data.data?.timeseries ?? {}).length > 0
        ),
      }
    },
  })
}

export default useOITimeSeriesQueries
