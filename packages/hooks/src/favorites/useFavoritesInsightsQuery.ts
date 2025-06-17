import { useQuery } from "@tanstack/react-query"

import { Tier, TraderInsights } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type FavoritesInsightsQueryArgs = {
  tier: Tier
  open_trades_limit: number
  activity_feed_limit: number
  wallets?: {
    wallet: string
    protocol: PerpsProtocolKeys
  }[]
}

const useFavoritesInsightsQuery = (baseUrl: string, args: FavoritesInsightsQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<TraderInsights>({
    queryKey: queryKeys.favoritesInsights(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/perps/agg-trader-insights-by-wallet-protocol`)

      url.searchParams.append("tier", Tier.MONTH)
      url.searchParams.append("open_trades_limit", "10")
      url.searchParams.append("activity_feed_limit", "10")

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(args.wallets),
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && Boolean(args.wallets?.length),
  })
}

export default useFavoritesInsightsQuery
