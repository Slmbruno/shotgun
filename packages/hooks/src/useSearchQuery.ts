import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SearchByTraderWalletProtocolQueryArgs = {
  query: string
}

export type SearchTokenData = {
  token_address: string
  pool_address: string
  symbol: string
  name: string
  image_url?: string
  created_time: number
  market_cap: number
  liquidity: number
  volume: number
  price: number
}

export type SearchWalletData = {
  wallet: string
  protocol: ProtocolKeys
}

export type SearchResponse =
  | { type: "wallet"; data: SearchWalletData }
  | { type: "token"; data: SearchTokenData }

//todo :review
const useSearchQuery = (
  baseUrl: string,
  args: SearchByTraderWalletProtocolQueryArgs,
  options?: Partial<UseQueryOptions<SearchResponse[]>>
) => {
  return useQuery<SearchResponse[]>({
    queryKey: queryKeys.search(args.query),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/search`)

      url.searchParams.append("search_param", args.query)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    ...options,
  })
}

export default useSearchQuery
