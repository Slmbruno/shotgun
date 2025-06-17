import { useQueries } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { TimeSeriesEvents, TimeSeriesResponse } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  events: TimeSeriesEvents
  timeseries: TimeSeriesResponse
}

export type FRTimeSeriesByProtocolArgs = {
  tier: Tier
  token: string | null
  protocols: PerpsProtocolKeys[]
}

const useFRTimeSeriesByProtocolQuery = (baseUrl: string, args: FRTimeSeriesByProtocolArgs) => {
  return useQueries({
    queries: args.protocols.slice(0, 10).map((protocol) => ({
      queryKey: queryKeys.fundingRateTimeSeriesByProtocol({ ...args, protocols: [protocol] }),
      queryFn: async () => {
        const url = new URL(`${baseUrl}/funding-rate/timeseries`)

        url.searchParams.append("tier", args.tier)
        url.searchParams.append("protocol", protocol)
        args.token && url.searchParams.append("token", args.token)

        const res = await fetch(url.toString())

        return {
          data: await handleApiResponse<ApiResponse>(res),
          name: protocol,
        }
      },
      enabled: Boolean(args.token),
    })),
    combine: (res) => ({
      isLoading: res.some((query) => query.isLoading),
      data: res
        .map((query) => ({ ...query.data }))
        .filter((entry) => Object.keys(entry.data?.timeseries ?? {}).length > 0),
    }),
  })
}
export default useFRTimeSeriesByProtocolQuery
