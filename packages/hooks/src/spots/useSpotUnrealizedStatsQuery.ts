import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"
import { spotApiBaseUrl } from "./useSpotAddressStatsQuery"

export type SpotUnrealizedStatsQueryArgs = {
  address: string
  chain: ChainKeys
}

const useSpotUnrealizedStatsQuery = (args: SpotUnrealizedStatsQueryArgs) => {
  return useQuery<{ unrealized_pnl: number; unrealized_roi: number; moonshots: number }>({
    queryKey: queryKeys.spotUnrealizedStats(args),
    queryFn: async () => {
      const url = new URL(`${spotApiBaseUrl}/spot/unrealized_stats`)

      url.searchParams.append("chain", args.chain)
      url.searchParams.append("wallet_address", args.address)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSpotUnrealizedStatsQuery
