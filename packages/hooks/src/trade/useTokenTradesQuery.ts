import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTokenTradesQueryArgs = {
  tokenAddress?: string
  poolAddress?: string
  nextCursor: string
}

export type SpotTransaction = {
  hash: string
  kind: "sell" | "buy"
  amount: number
  volume_usd: number
  volume_sol: number
  price_usd: number
  price_sol: number
  market_cap_usd: number
  market_cap_sol: number
  wallet: string
  time: number
  program: string
}

const useTokenTradesQuery = (baseUrl: string, args: UseTokenTradesQueryArgs) => {
  return useQuery<SpotTransaction[]>({
    queryKey: queryKeys.tokenTrades(),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.tokenAddress}/${args.poolAddress}/trades`)

      url.searchParams.append("next_cursor", args.nextCursor)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.tokenAddress && !!args.poolAddress,
    // Enable real-time updates via WebSocket
    refetchInterval: false, // Disable polling since WebSocket handles updates
    staleTime: 0, // Always consider data stale to allow WebSocket updates
  })
}

export default useTokenTradesQuery
