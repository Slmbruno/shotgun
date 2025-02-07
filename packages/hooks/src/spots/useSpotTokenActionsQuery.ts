import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import { TokenAction } from "@shotgun/types/spots"
import handleApiResponse from "@shotgun/utils/api"

import { spotApiBaseUrl } from "../constants"
import { queryKeys } from "./queryKeys"

export type SpotTokenActionsQueryArgs = {
  address: string
  limit: number
  offset: number
}

const useSpotTokenActionsQuery = (args: SpotTokenActionsQueryArgs) => {
  return useQuery<{ response: TokenAction[]; total: number }>({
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
