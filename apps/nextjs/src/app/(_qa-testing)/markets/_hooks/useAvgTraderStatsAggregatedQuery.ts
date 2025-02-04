import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import { AggregationType, AvgTraderStats } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { ProtocolKeys } from "../../../../constants/protocols"
import { queryKeys } from "./queryKeys"

const useAvgTraderStatsAggregatedQuery = (
  tokens: string[],
  protocols: ProtocolKeys[],
  aggregateBy: AggregationType
) => {
  return useQuery<AvgTraderStats[]>({
    queryKey: queryKeys.avgTraderStatsAggregated(aggregateBy, protocols, tokens),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/markets/avg_trader_stats_aggregated`)

      url.searchParams.append("aggregate_by", aggregateBy.toString() || "")
      tokens.forEach((protocol) => url.searchParams.append("tokens", protocol))
      protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useAvgTraderStatsAggregatedQuery
