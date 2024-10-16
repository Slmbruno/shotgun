import { useQuery } from "@tanstack/react-query"

import { ProtocolKeys } from "../../constants/protocols"
import { queryKeys } from "../../constants/queryKeys"
import { AggregationType, MarketGlobalStats } from "../../types"
import handleApiResponse from "../../utils/api"
import { apiBaseUrl } from "../useCurrenciesApi"

export type GlobalStatsQueryArgs = {
  tokens: string[]
  protocols: ProtocolKeys[]
  aggregateBy: AggregationType
}

const useGlobalStatsAggregatedQuery = (args: GlobalStatsQueryArgs) => {
  return useQuery<MarketGlobalStats[]>({
    queryKey: queryKeys.globalStatsAggregated(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/markets/global_stats_aggregated`)

      url.searchParams.append("aggregate_by", args.aggregateBy.toString() || "")
      args.tokens.forEach((protocol) => url.searchParams.append("tokens", protocol))
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGlobalStatsAggregatedQuery
