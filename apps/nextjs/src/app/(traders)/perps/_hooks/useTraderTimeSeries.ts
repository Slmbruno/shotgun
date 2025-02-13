import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { Tier } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { TimeSeriesEvents, TimeSeriesResponse } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useTraderTimeSeries = (
  traderAddress: string,
  protocol: ProtocolKeys | null,
  tier: Tier,
  max_datapoints: number
) =>
  useQuery<{ timeseries: TimeSeriesResponse; events: TimeSeriesEvents }>({
    queryKey: queryKeys.traderTimeSeries(traderAddress, protocol, tier, max_datapoints),

    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/timeseries`)

      if (protocol) {
        url.searchParams.append("protocol", protocol)
      }
      if (max_datapoints) {
        url.searchParams.append("max_datapoints", max_datapoints.toString())
      }

      url.searchParams.append("tier", tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })

export default useTraderTimeSeries
