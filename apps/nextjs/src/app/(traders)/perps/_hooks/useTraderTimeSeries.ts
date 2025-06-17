import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { TimeSeriesEvents, TimeSeriesResponse } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "./queryKeys"

const useTraderTimeSeries = (
  traderAddress: string,
  protocol: PerpsProtocolKeys | null,
  tier: Tier,
  max_datapoints: number,
  queryOptions?: Partial<
    UseQueryOptions<{ timeseries: TimeSeriesResponse; events: TimeSeriesEvents }>
  >
) =>
  useQuery<{ timeseries: TimeSeriesResponse; events: TimeSeriesEvents }>({
    queryKey: queryKeys.traderTimeSeries(traderAddress, protocol, tier, max_datapoints),

    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/traders/${traderAddress}/timeseries`)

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
    ...queryOptions,
  })

export default useTraderTimeSeries
