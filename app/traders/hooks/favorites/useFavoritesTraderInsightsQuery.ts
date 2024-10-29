import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import { Filter } from "../../../../constants/filters"
import { ProtocolKeys } from "../../../../constants/protocols"
import { Tier, TraderInsights } from "../../../../types"
import handleApiResponse from "../../../../utils/api"
import { queryKeys } from "../../queryKeys"

const useFavoritesTraderInsightsQuery = (
  tier: Tier,
  protocols: ProtocolKeys[],
  filters: Filter[],
  listId: string | null
) => {
  return useQuery<TraderInsights>({
    queryKey: queryKeys.favoritesTraderInsights(protocols, tier, filters, listId),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/insights`)

      url.searchParams.append("tier", tier)
      url.searchParams.append("open_trades_limit", "10")
      url.searchParams.append("activity_feed_limit", "10")
      listId && url.searchParams.append("list_id", listId)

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
    enabled: listId !== null,
  })
}

export default useFavoritesTraderInsightsQuery
