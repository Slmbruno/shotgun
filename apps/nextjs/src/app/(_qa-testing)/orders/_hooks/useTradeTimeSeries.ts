import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import { TimeSeriesEvents } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

interface TradeTimeseries {
  timeseries: Record<string, { pnl: number; roi: number }>
  events: TimeSeriesEvents
}

const useTradeTimeSeries = (tradeId: string) => {
  return useQuery<TradeTimeseries>({
    queryKey: queryKeys.tradeTimeseries(tradeId),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/trades/${tradeId}/timeseries`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradeTimeSeries
