import { useQuery } from "@tanstack/react-query"

import { AggregationType, AvgTraderStats } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "./queryKeys"

const useAvgTraderStatsAggregatedQuery = (
  tokens: string[],
  protocols: PerpsProtocolKeys[],
  aggregateBy: AggregationType
) => {
  return useQuery<AvgTraderStats[]>({
    queryKey: queryKeys.avgTraderStatsAggregated(aggregateBy, protocols, tokens),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/markets/avg_trader_stats_aggregated`)

      url.searchParams.append("aggregate_by", aggregateBy.toString() || "")
      tokens.forEach((protocol) => url.searchParams.append("tokens", protocol))
      protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useAvgTraderStatsAggregatedQuery
