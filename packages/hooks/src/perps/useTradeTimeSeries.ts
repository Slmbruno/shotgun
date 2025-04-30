import { useQuery } from "@tanstack/react-query"

import { TimeSeriesEvents } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

interface TradeTimeseries {
  timeseries: Record<string, { pnl: number; roi: number }>
  events: TimeSeriesEvents
}

export type TradeTimeSeriesArgs = {
  tradeId: string
  noisy: boolean
}

const useTradeTimeSeries = (baseUrl: string, args: TradeTimeSeriesArgs) => {
  return useQuery<TradeTimeseries>({
    queryKey: queryKeys.tradeTimeseries(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/trades/${args.tradeId}/timeseries`)

      url.searchParams.append("noisy", args.noisy.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradeTimeSeries
