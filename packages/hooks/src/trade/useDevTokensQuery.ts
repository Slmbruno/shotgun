import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseDevTokensQueryArgs = {
  tokenAddress: string
}

export type DevToken = {
  token_address: string
  pool_address: string
  market: string
  symbol: string
  image_url: string
  created_time: number
  liquidity: number
  market_cap: number
  price: number
  sells: number
  buys: number
  volume: number
  holders: number
  bonding_percent: number | null
  txns: number
}

const useDevTokensQuery = (baseUrl: string, args: UseDevTokensQueryArgs) => {
  return useQuery<{
    total: number
    tokens: DevToken[]
  }>({
    queryKey: queryKeys.topTraders(args.tokenAddress),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/deployed-by/${args.tokenAddress}`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useDevTokensQuery
