import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { Tier, TraderInsights } from "@shotgun/types"
import { Filter } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TraderInsightsQueryArgs = {
  tier: Tier
  protocols: PerpsProtocolKeys[]
  filters: Partial<Record<PerpsFilterKey, Filter<PerpsFilterKey>>>
}

const useTraderInsightsQuery = (
  baseUrl: string,
  args: TraderInsightsQueryArgs,
  queryOptions?: Partial<UseQueryOptions<TraderInsights>>
) => {
  return useQuery<TraderInsights>({
    queryKey: queryKeys.traderInsights(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/perps/agg-trader-insights`)

      url.searchParams.append("tier", args.tier)
      url.searchParams.append("open_trades_limit", "10")
      url.searchParams.append("activity_feed_limit", "10")
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(Object.values(args.filters).filter((filter) => filter.isActive)),
      })

      return handleApiResponse(res)
    },
    ...queryOptions,
  })
}

export default useTraderInsightsQuery
