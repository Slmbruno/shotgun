import { useQuery } from "@tanstack/react-query"

import { TokenStats, TrendingTokenTimeframe } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTokenInfoQueryArgs = {
  token: string
  timeframe: TrendingTokenTimeframe //TODO: check
}

const useGetTokenStats = (baseUrl: string, args: UseTokenInfoQueryArgs) => {
  return useQuery<TokenStats>({
    queryKey: queryKeys.tokenStats(args.token, args.timeframe),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.token}/stats/${args.timeframe}`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.token,
    // Enable real-time updates via WebSocket
    refetchInterval: false, // Disable polling since WebSocket handles updates
    staleTime: 0, // Always consider data stale to allow WebSocket updates
  })
}

export default useGetTokenStats
