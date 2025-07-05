import { useQuery } from "@tanstack/react-query"

import { TokenInfo } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTokenInfoQueryArgs = {
  token: string
  // timeframe: TrendingTokenTimeframe //TODO: check
}

const useGetTokenInfo = (baseUrl: string, args: UseTokenInfoQueryArgs) => {
  return useQuery<TokenInfo>({
    queryKey: queryKeys.tokenInfo(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.token}/info`)

      // url.searchParams.append("timeframe", args.timeframe)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.token,
    // Enable real-time updates via WebSocket
    refetchInterval: false, // Disable polling since WebSocket handles updates
    staleTime: 0, // Always consider data stale to allow WebSocket updates
  })
}

export default useGetTokenInfo
