import { Filter } from "react-native-svg"
import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { ProtocolKeys } from "@shotgun/constants/protocols"
import { Tier, TraderInsights } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useTraderInsightsQuery = (
  tier: Tier,
  protocols: ProtocolKeys[],
  filters: Filter[],
  queryOptions?: Partial<UseQueryOptions<TraderInsights>>
) => {
  return useQuery<TraderInsights>({
    queryKey: queryKeys.traderInsights(protocols, tier, filters),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/insights`)

      url.searchParams.append("tier", tier)
      url.searchParams.append("open_trades_limit", "10")
      url.searchParams.append("activity_feed_limit", "10")
      protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(filters),
      })

      return handleApiResponse(res)
    },
    ...queryOptions,
  })
}

export default useTraderInsightsQuery
