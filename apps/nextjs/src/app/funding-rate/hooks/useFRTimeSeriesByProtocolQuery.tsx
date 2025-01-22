import { useQueries } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { Tier } from "@shotgun/types"
import { TimeSeriesEvents, TimeSeriesResponse } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { ProtocolKeys } from "../../../constants/protocols"
import { queryKeys } from "../queryKeys"

type ApiResponse = {
  events: TimeSeriesEvents
  timeseries: TimeSeriesResponse
}

export type FRTimeSeriesByProtocolArgs = {
  tier: Tier
  token: string | null
  protocols: ProtocolKeys[]
}

const useFRTimeSeriesByProtocolQuery = (args: FRTimeSeriesByProtocolArgs) => {
  return useQueries({
    queries: args.protocols.slice(0, 10).map((protocol) => ({
      queryKey: queryKeys.fundingRateTimeSeriesByProtocol({ ...args, protocols: [protocol] }),
      queryFn: async () => {
        const url = new URL(`${apiBaseUrl}/funding-rate/timeseries`)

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
      data: res.map((query) => ({ ...query.data })),
    }),
  })
}
export default useFRTimeSeriesByProtocolQuery
