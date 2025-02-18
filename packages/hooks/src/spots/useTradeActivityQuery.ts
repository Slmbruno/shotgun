import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spots"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeActivityQueryArgs = {
  chain: ChainKeys
  walletAddress: string
  offset: number
  limit: number
  tokenAddress?: string
}

const useTradeActivityQuery = (baseUrl: string, args: TradeActivityQueryArgs) => {
  const { chain, tokenAddress, walletAddress, offset, limit } = args

  return useQuery<TradeActivity[]>({
    queryKey: queryKeys.tradeActivity(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/get_defi_activities`)

      url.searchParams.append("chain", chain)
      url.searchParams.append("limit", limit.toString())
      url.searchParams.append("offset", offset.toString())
      url.searchParams.append("wallet_address", walletAddress)

      tokenAddress && url.searchParams.append("token_address", tokenAddress)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradeActivityQuery
