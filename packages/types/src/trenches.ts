type Risk = {
  name: string
  description: string
  value: string
}

export enum TrenchType {
  LATEST = "latest",
  GRADUATING = "graduating",
  GRADUATED = "graduated",
}

type Market =
  | "pumpfun"
  | "pumpfun-amm"
  | "raydium-launchpad"
  | "raydium-cpmm"
  | "meteora-curve"
  | "meteora-dyn"
  | "moonshot"
  | "boop"

export const marketLabelMap: Record<Market, string> = {
  pumpfun: "Pump.fun",
  "pumpfun-amm": "Pump.fun AMM",
  "raydium-launchpad": "Raydium Launchpad",
  "raydium-cpmm": "Raydium CPMM",
  "meteora-curve": "Meteora Curve",
  "meteora-dyn": "Meteora Dyn",
  moonshot: "Moonshot",
  boop: "Boop",
}

export type TrenchData = {
  buys: number
  created_time: number | null
  migrated_time: number | null
  curve_percent: number | null
  dev_holding: number
  discord: string | null
  global_fees: number
  holders: number
  image_url: string
  liquidity: number
  market: Market
  market_cap: number
  name: string
  pool_address: string
  price: number
  risk: {
    rugged: boolean
    risks: Risk[]
    score: number
  }
  risks: Risk[]
  description: string
  level: string
  score: number
  value: string
  rugged: boolean
  sells: number
  snipers: number
  symbol: string | null
  telegram: string | null
  token_address: string
  top_10_holders: number
  trench: TrenchType
  twitter: string
  txns: number
  volume: number
  website: string | null
}
