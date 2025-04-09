import { useQuery } from "@tanstack/react-query"

import { SpotTier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { Spot } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotAddressStatsQueryArgs = {
  address: string
  chain: ChainKeys
  tier: SpotTier
}

const useSpotAddressStatsQuery = (baseUrl: string, args: SpotAddressStatsQueryArgs) => {
  return useQuery<Spot>({
    queryKey: queryKeys.spotAddressStats(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/${args.address}/stats`)

      url.searchParams.append("chain", args.chain)
      url.searchParams.append("tier", args.tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: args.address !== "",
  })
}

export default useSpotAddressStatsQuery
