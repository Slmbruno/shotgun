import { useQuery } from "@tanstack/react-query"

import { Tier, TraderInsights } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type FavoritesInsightsQueryArgs = {
  tier: Tier
  open_trades_limit: number
  activity_feed_limit: number
  traderAddresses?: string[]
}

const useFavoritesInsightsQuery = (baseUrl: string, args: FavoritesInsightsQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<TraderInsights>({
    queryKey: queryKeys.favoritesInsights(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/favorites/insights`)

      url.searchParams.append("open_trades_limit", args.open_trades_limit.toString())
      url.searchParams.append("activity_feed_limit", args.activity_feed_limit.toString())

      if (args.traderAddresses && args.traderAddresses.length > 0) {
        args.traderAddresses.forEach((address) =>
          url.searchParams.append("traders_address_list", address)
        )
      }

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && Boolean(args.traderAddresses?.length),
  })
}

export default useFavoritesInsightsQuery
