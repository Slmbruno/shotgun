import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTopTradersQueryArgs = {
  tokenAddress: string
}

export type TopTrader = {
  wallet_address: string
  pnl: number
  bought: number
  sold: number
  txs: {
    buys: number
    sells: number
  }
  remaining: number
  balance: {
    current: number
    max: number
  }
}

const useTopTradersQuery = (baseUrl: string, args: UseTopTradersQueryArgs) => {
  return useQuery<TopTrader[]>({
    queryKey: queryKeys.topTraders(args.tokenAddress),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.tokenAddress}/top-traders`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTopTradersQuery
