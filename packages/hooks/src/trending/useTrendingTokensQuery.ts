import { useQuery } from "@tanstack/react-query"

import { TrendingTokenInfo, TrendingTokenTimeframe } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type TrendingTokensQueryArgs = {
  timeframe: TrendingTokenTimeframe
  sortBy?: string
}

const useTrendingTokensQuery = (baseUrl: string, args: TrendingTokensQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<TrendingTokenInfo[]>({
    queryKey: ["getTrendingTokens", args.timeframe],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/trending`)

      url.searchParams.set("interval", args.timeframe)
      args.sortBy && url.searchParams.set("sort_by", args.sortBy)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && !!args.timeframe,
    retry: false,
  })
}

export default useTrendingTokensQuery
