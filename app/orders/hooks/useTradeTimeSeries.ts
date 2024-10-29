import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { TimeSeriesEvents } from "../../../types/timeSeries"
import { queryKeys } from "../queryKeys"

interface TradeTimeseries {
  timeseries: {
    [key in string]: {
      pnl: number
      roi: number
    }
  }
  events: TimeSeriesEvents
}

const useTradeTimeSeries = (tradeId: string) => {
  return useQuery<TradeTimeseries>({
    queryKey: queryKeys.tradeTimeseries(tradeId),
    queryFn: async () =>
      await fetch(`${apiBaseUrl}/trades/${tradeId}/timeseries`).then((res) => {
        if (!res.ok) {
          throw new Error("Network response was not ok")
        }

        return res.json()
      }),
  })
}

export default useTradeTimeSeries
