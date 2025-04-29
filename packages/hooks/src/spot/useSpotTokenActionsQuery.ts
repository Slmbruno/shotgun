import { useQuery } from "@tanstack/react-query"

import { SortDir } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { TokenAction } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotTokenActionsQueryArgs = {
  address: string
  limit: number
  offset: number
  sortBy: string
  sortDir: SortDir
}

const useSpotTokenActionsQuery = (baseUrl: string, args: SpotTokenActionsQueryArgs) => {
  return useQuery<{ response: TokenAction[]; total: number }>({
    queryKey: queryKeys.spotTokenActions(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/${args.address}/token_actions`)

      url.searchParams.append("chain", ChainKeys.SOLANA)
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("sort_by", args.sortBy)
      url.searchParams.append("sort_dir", args.sortDir)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSpotTokenActionsQuery
