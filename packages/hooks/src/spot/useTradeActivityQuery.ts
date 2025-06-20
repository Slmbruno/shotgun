import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeActivityQueryArgs = {
  chain: ChainKeys
  walletAddress: string
  next_cursor?: string
  tokenAddress?: string
}

// TODO: fix infinite query
const useTradeActivityQuery = (baseUrl: string, args: TradeActivityQueryArgs) => {
  const { chain, tokenAddress, walletAddress, next_cursor } = args

  return useInfiniteQuery({
    queryKey: queryKeys.tradeActivity(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/${walletAddress}/get_defi_activities`)

      url.searchParams.append("chain", chain)
      next_cursor && url.searchParams.append("next_cursor", next_cursor)
      tokenAddress && url.searchParams.append("token_address", tokenAddress)

      const res = await fetch(url.toString())

      return handleApiResponse<{
        hasNextPage: boolean
        next_cursor: number | null
        swapActions: TradeActivity[]
      }>(res)
    },
    initialPageParam: 0,
    getNextPageParam: (lastGroup) => {
      if (!lastGroup.hasNextPage) {
        return undefined
      }

      return lastGroup.next_cursor
    },
    placeholderData: keepPreviousData,
    enabled: !!walletAddress,
  })
}

export default useTradeActivityQuery
