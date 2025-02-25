import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotTradeDetailsQueryArgs = {
  chain: ChainKeys
  walletAddress: string
  tokenAddress: string
  tier: Tier
}

const useSpotTradeDetailsTimeSeriesQuery = (baseUrl: string, args: SpotTradeDetailsQueryArgs) => {
  const { chain, tokenAddress, walletAddress, tier } = args

  return useQuery<{
    timeseries: Record<string, number>
    events: Record<string, { number_buys: number; number_sells: number }>
  }>({
    queryKey: queryKeys.spotTradeDetails(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/trade_details/timeseries`)

      url.searchParams.append("chain", chain)
      url.searchParams.append("token_address", tokenAddress)
      url.searchParams.append("wallet_address", walletAddress)
      url.searchParams.append("tier", tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSpotTradeDetailsTimeSeriesQuery
