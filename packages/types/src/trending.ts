import { Market } from "./trenches"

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

export enum CurveStatus {
  LATEST = "latest",
  GRADUATING = "graduating",
  GRADUATED = "graduated",
}

export type TrendingTokenInfo = {
  metadata: TokenMetadata
  pool: Pool
  risk: Risk
  dex_paid: boolean
  stats: TokenStats
  holders: HoldersInfo
  migrated: number | null
  global_fees: TokenFees
}

export type TokenStats = {
  txns: number
  buys: number
  sells: number
  bought: number
  sold: number
  volume: number
  volume_24h: number
  price: number
  price_change: {
    "1m": number
    "5m": number
    "30m": number
    "1h": number
    "6h": number
    "24h": number
  } | null
  net_volume: number
}

export type TokenMetadata = {
  address: string
  dev_address: string | null
  symbol: string | null
  name: string | null
  description: string
  image: string | null
  website: string | null
  twitter: string | null
  discord: string | null
  decimals: number | null
  telegram: string | null
  created_time: number | null
  migrated_time: number | null
  curve_status: CurveStatus | null
}

// TODO
/**
 * @description t - trading
 * @description p - priority
 */
export type TokenFees = {
  t: number // trading
  p: number // priority
}

export type Pool = {
  address: string
  market: Market
  liquidity: number
  price: number
  market_cap: number
  supply: number
  buys: number
  sells: number
  volume: number
  volume_24h: number
  no_mint: boolean
  blacklist: boolean
  burnt: number
  curve_percent: number
  txns: number
  last_updated: number
}

export type PoolPrice = {
  price: string
  time: number
}

type Risk = {
  rugged: boolean
  risks: {
    name: string
    description: string
    level: string
    score: number
    value: number
  }[]
  score: number
}

export type TokenInfo = {
  metadata: TokenMetadata
  pool: Pool
  risk: Risk
  holders: HoldersInfo
  dex_paid: boolean
  global_fees: TokenFees
}

export type DevInfo = {
  total: number
  migrated: number
  tokens: DevTokenInfo[]
}

export type DevTokenInfo = TokenInfo & {
  ath: {
    highest_market_cap: number
    highest_price: number
    pool_id: string
    timestamp: number
  } | null
}

export type HoldersInfo = {
  count: number
  dev_percent: number
  insiders_percent: number
  top_10_percent: number
  snipers_percent: number
}

export type TopTrader = {
  address: string
  remaining: number
  remaining_percent: number
  bought: number
  sold: number
  bought_usd: number
  sold_usd: number
  pnl: number
  roi: number
  buys: number
  sells: number
  txns: number
  tag: string | null

  // Added by us
  tokenInfo?: TokenInfo
  price?: number
  supply?: number
}
