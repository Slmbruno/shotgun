import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeActivityQueryArgs = {
  chain: ChainKeys
  walletAddress: string
  limit: number
  tokenAddress?: string
}

const useTradeActivityQuery = (baseUrl: string, args: TradeActivityQueryArgs) => {
  const { chain, tokenAddress, walletAddress, limit } = args

  return useInfiniteQuery({
    queryKey: queryKeys.tradeActivity(args),
    queryFn: async ({ pageParam }) => {
      const url = new URL(`${baseUrl}/spot/${walletAddress}/get_defi_activities`)

      url.searchParams.append("chain", chain)
      url.searchParams.append("limit", limit.toString())
      url.searchParams.append("offset", (pageParam * limit).toString())

      tokenAddress && url.searchParams.append("token_address", tokenAddress)

      const res = await fetch(url.toString())

      return handleApiResponse<TradeActivity[]>(res)
    },
    initialPageParam: 0,
    getNextPageParam: (lastGroup, groups) => {
      if (lastGroup.length < args.limit) {
        return undefined
      }
      return groups.length
    },
    placeholderData: keepPreviousData,
    enabled: !!walletAddress,
  })
}

export default useTradeActivityQuery
