import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTokenTradesQueryArgs = {
  tokenAddress: string
  nextCursor: string
}

export type SpotTradingTrade = {
  tx: string
  amount: number
  price_usd: number
  volume: number
  volume_sol: number
  type: "buy" | "sell"
  wallet: string
  time: number
  program: string
  pools: string[]
}

type Response = {
  trades: SpotTradingTrade[]
  next_cursor: string
  has_next_page: boolean
}

const useTokenTradesQuery = (baseUrl: string, args: UseTokenTradesQueryArgs) => {
  return useQuery<Response>({
    queryKey: queryKeys.tokenTrades(args.tokenAddress),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.tokenAddress}/trades`)

      url.searchParams.append("next_cursor", args.nextCursor)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTokenTradesQuery
