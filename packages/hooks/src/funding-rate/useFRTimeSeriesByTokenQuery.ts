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

export type FRTimeSeriesByTokenArgs = {
  tier: Tier
  tokens: string[]
  protocol?: PerpsProtocolKeys
}

const useFRTimeSeriesByTokenQuery = (baseUrl: string, args: FRTimeSeriesByTokenArgs) => {
  return useQueries({
    queries: args.tokens.slice(0, 10).map((token) => ({
      queryKey: queryKeys.fundingRateTimeSeriesByToken({ ...args, tokens: [token] }),
      queryFn: async () => {
        const url = new URL(`${baseUrl}/funding-rate/timeseries`)

        url.searchParams.append("token", token)
        url.searchParams.append("tier", args.tier)
        args.protocol && url.searchParams.append("protocol", args.protocol)

        const res = await fetch(url.toString())

        return {
          data: await handleApiResponse<ApiResponse>(res),
          name: token,
        }
      },
      enabled: Boolean(args.protocol),
    })),
    combine: (res) => ({
      isLoading: res.some((query) => query.isLoading),
      data: res.map((query) => ({ ...query.data })),
    }),
  })
}
export default useFRTimeSeriesByTokenQuery
