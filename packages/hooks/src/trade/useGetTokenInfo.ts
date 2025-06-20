import { useQuery } from "@tanstack/react-query"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TokenInfo = {
  address: string
  metadata: {
    symbol: string
    name: string
    description: string
    image: string
    website: string
    twitter: string
    decimals: number
    telegram: string
    created_time: number
  }
  stats: {
    holders: number
    buys: number
    sells: number
    price: number
    price_change: {
      "1m": number
      "5m": number
      "30m": number
      "1h": number
      "6h": number
      "24h": number
    }
    txns: number
  }
  pool: {
    address: string
    liquidity: number
    market_cap: number
    volume: number
    volume_24h: number
    no_mint: boolean
    blacklist: boolean
    burnt: number
    top_10: number
    insiders_holding: number | null
    dev_address: string | null
    dev_holding: number | null
    initial_liquidity: number | null
  }
  risk: {
    rugged: false
    score: number
    risks: {
      name: string
      description: string
      level: string
      score: number
      value: number
    }[]
  }
}

export type UseTokenTradesQueryArgs = {
  token: string
  timeframe: TrendingTokenTimeframe //TODO: check
}

const useGetTokenInfo = (baseUrl: string, args: UseTokenTradesQueryArgs) => {
  return useQuery<TokenInfo>({
    queryKey: queryKeys.tokenInfo(args.token),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.token}/info`)

      url.searchParams.append("timeframe", args.timeframe)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGetTokenInfo
