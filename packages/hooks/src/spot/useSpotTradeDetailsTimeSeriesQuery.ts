import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { SpotTier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotTradeDetailsQueryArgs = {
  chain: ChainKeys
  walletAddress: string
  tokenAddress: string
  tier: SpotTier
}

type Response = {
  timeseries: Record<string, number>
  events: Record<string, { number_buys: number; number_sells: number }>
}

const useSpotTradeDetailsTimeSeriesQuery = (
  baseUrl: string,
  args: SpotTradeDetailsQueryArgs,
  queryOptions?: Partial<UseQueryOptions<Response>>
) => {
  const { chain, tokenAddress, walletAddress, tier } = args

  return useQuery<Response>({
    queryKey: queryKeys.spotTradeDetails(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/${walletAddress}/token/${tokenAddress}/timeseries`)

      url.searchParams.append("chain", chain)
      url.searchParams.append("tier", tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    ...queryOptions,
  })
}

export default useSpotTradeDetailsTimeSeriesQuery
