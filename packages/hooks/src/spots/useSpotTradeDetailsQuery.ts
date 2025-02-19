import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spots"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotTradeDetailsQueryArgs = {
  chain: ChainKeys
  walletAddress: string
  tokenAddress: string
}

const useSpotTradeDetailsQuery = (baseUrl: string, args: SpotTradeDetailsQueryArgs) => {
  const { chain, tokenAddress, walletAddress } = args

  return useQuery<TradeActivity[]>({
    queryKey: queryKeys.spotTradeDetails(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/get_trade_details`)

      url.searchParams.append("chain", chain)
      url.searchParams.append("token_address", tokenAddress)
      url.searchParams.append("wallet_address", walletAddress)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSpotTradeDetailsQuery
