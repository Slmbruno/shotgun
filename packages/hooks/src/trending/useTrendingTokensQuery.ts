import { useQuery } from "@tanstack/react-query"

import { TrendingToken, TrendingTokenTimeframe } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useTrendingTokensQuery = (baseUrl: string, timeframe: TrendingTokenTimeframe) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<TrendingToken[]>({
    queryKey: ["getTrendingTokens", timeframe],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/trending`)

      url.searchParams.set("timeframe", timeframe)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && !!timeframe,
    retry: false,
  })
}

export default useTrendingTokensQuery
