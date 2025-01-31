import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/constants/chains"
import { TokenAction } from "@shotgun/types/spots"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"
import { spotApiBaseUrl } from "./useSpotAddressStatsQuery"

export type SpotTokenActionsQueryArgs = {
  address: string
  limit: number
  offset: number
}

const useSpotTokenActionsQuery = (args: SpotTokenActionsQueryArgs) => {
  return useQuery<TokenAction[]>({
    queryKey: queryKeys.spotTokenActions(args),
    queryFn: async () => {
      const url = new URL(`${spotApiBaseUrl}/spot/${args.address}/token_actions`)

      url.searchParams.append("chain", ChainKeys.SOLANA)
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("offset", args.offset.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSpotTokenActionsQuery
