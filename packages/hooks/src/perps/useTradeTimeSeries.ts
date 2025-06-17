import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { TradeTimeseries } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeTimeSeriesArgs = {
  tradeId: string
  noisy: boolean
  protocol: PerpsProtocolKeys
}

const useTradeTimeSeries = (
  baseUrl: string,
  args: TradeTimeSeriesArgs,
  queryOptions?: Partial<UseQueryOptions<TradeTimeseries>>
) => {
  return useQuery<TradeTimeseries>({
    queryKey: queryKeys.tradeTimeseries(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/trades/${args.tradeId}/timeseries`)

      url.searchParams.append("noisy", args.noisy.toString())
      url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    ...queryOptions,
  })
}

export default useTradeTimeSeries
