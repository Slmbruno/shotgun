import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { Filter } from "@shotgun/constants/filters"
import { Tier, TraderInsights } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"

export type FavoritesTraderInsightsQueryArgs = {
  tier: Tier
  filters: Filter[]
  listId: string | null
  queryOptions?: Partial<UseQueryOptions<TraderInsights>>
}
const useFavoritesTraderInsightsQuery = (
  baseUrl: string,
  args: FavoritesTraderInsightsQueryArgs
) => {
  const { tier, filters, listId, queryOptions } = args

  const ownerAddress = useAccountStore((s) => s.wallet?.address)

  return useQuery<TraderInsights>({
    queryKey: queryKeys.favoritesTraderInsights(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/favorites/insights`)

      url.searchParams.append("tier", tier)
      url.searchParams.append("open_trades_limit", "10")
      url.searchParams.append("activity_feed_limit", "10")
      listId && url.searchParams.append("list_id", listId)
      ownerAddress && url.searchParams.append("owner_address", ownerAddress)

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
    enabled: Boolean(ownerAddress),
    ...queryOptions,
  })
}

export default useFavoritesTraderInsightsQuery
