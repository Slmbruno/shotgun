import { useQuery } from "@tanstack/react-query"

import { SpotTier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotUnrealizedStatsQueryArgs = {
  address: string
  chain: ChainKeys
  tier: SpotTier
}

const useSpotUnrealizedStatsQuery = (baseUrl: string, args: SpotUnrealizedStatsQueryArgs) => {
  return useQuery<{ unrealized_pnl: number; unrealized_roi: number; moonshots: number }>({
    queryKey: queryKeys.spotUnrealizedStats(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/${args.address}/unrealized_stats`)

      url.searchParams.append("chain", args.chain)
      url.searchParams.append("tier", args.tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSpotUnrealizedStatsQuery
