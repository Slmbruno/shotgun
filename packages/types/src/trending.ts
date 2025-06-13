export type TrendingTokenTimeframe =
  | "1m"
  | "5m"
  | "15m"
  | "30m"
  | "1h"
  | "2h"
  | "3h"
  | "4h"
  | "5h"
  | "6h"
  | "12h"
  | "24h"

type TrendingTokenStats = {
  holders: number
  buys: number
  sells: number
  price: number
  price_change: Record<string, number>
  transactions: number
}

type TrendingTokenMetadata = {
  symbol: string
  name: string
  description: string
  image: string
  website: string
  twitter: string
  telegram: string
  created_time: number
}

type TrendingTokenPool = {
  id: string
  liquidity: number
  market_cap: number
  volume: number
  no_mint: true
  blacklist: true
  burnt: number
  top_10: number
  insiders: null
  dev_info: null
}

export type TrendingToken = {
  address: string
  metadata: TrendingTokenMetadata
  stats: TrendingTokenStats
  pool: TrendingTokenPool
}
