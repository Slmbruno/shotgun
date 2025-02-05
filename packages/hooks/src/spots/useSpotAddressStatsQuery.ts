import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { Spot } from "@shotgun/types/spots"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export const spotApiBaseUrl = "https://traders-spot.pulsar.finance/v1"

export type SpotAddressStatsQueryArgs = {
  address: string
  chain: ChainKeys
  tier: Tier
}

const useSpotAddressStatsQuery = (args: SpotAddressStatsQueryArgs) => {
  return useQuery<Spot>({
    queryKey: queryKeys.spotAddressStats(args),
    queryFn: async () => {
      const url = new URL(`${spotApiBaseUrl}/spot/${args.address}/stats`)

      url.searchParams.append("chain", args.chain)
      url.searchParams.append("tier", args.tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: args.address !== "",
  })
}

export default useSpotAddressStatsQuery
