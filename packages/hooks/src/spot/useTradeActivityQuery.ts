import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeActivityQueryArgs = {
  chain: ChainKeys
  walletAddress?: string
  limit: number
  tokenAddress?: string
}

const useTradeActivityQuery = (baseUrl: string, args: TradeActivityQueryArgs) => {
  const { chain, tokenAddress, walletAddress, limit } = args

  return useInfiniteQuery({
    queryKey: queryKeys.tradeActivity(args),
    queryFn: async ({ pageParam }) => {
      const url = new URL(`${baseUrl}/spot/get_defi_activities`)

      url.searchParams.append("chain", chain)
      url.searchParams.append("limit", limit.toString())
      url.searchParams.append("offset", (pageParam * limit).toString())

      walletAddress && url.searchParams.append("wallet_address", walletAddress)

      if (tokenAddress) {
        url.searchParams.append("token_address", tokenAddress)
      }

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    initialPageParam: 0,
    getNextPageParam: (_lastGroup, groups) => groups.length,
    placeholderData: keepPreviousData,
    enabled: !!walletAddress,
  })
}

export default useTradeActivityQuery
