import { useQuery } from "@tanstack/react-query"

import { SpotTier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotAvailableTiersQueryArgs = {
  address: string
  chain: ChainKeys
}

const useSpotAvailableTiersQuery = (baseUrl: string, args: SpotAvailableTiersQueryArgs) => {
  return useQuery<SpotTier[]>({
    queryKey: queryKeys.spotAvailableTiers(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/${args.address}/get_trader_tiers`)

      url.searchParams.append("chain", args.chain)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: args.address !== "",
  })
}

export default useSpotAvailableTiersQuery
