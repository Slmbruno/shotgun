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
  | "raydium"
  | "raydium-launchpad"
  | "raydium-launchpad-bonk"
  | "raydium-cpmm"
  | "meteora"
  | "meteora-curve"
  | "meteora-dyn"
  | "moonshot"
  | "boop"

export const marketLabelMap: Record<Market, string> = {
  pumpfun: "Pump.fun",
  "pumpfun-amm": "Pump.fun AMM",
  raydium: "Raydium",
  "raydium-launchpad": "Raydium Launchpad",
  "raydium-cpmm": "Raydium CPMM",
  "raydium-launchpad-bonk": "Raydium Launchpad Bonk",
  meteora: "Meteora",
  "meteora-curve": "Meteora Curve",
  "meteora-dyn": "Meteora Dyn",
  moonshot: "Moonshot",
  boop: "Boop",
}

export type TrenchData = {
  buys: number
  created_time: number | null
  curve_percent: number | null
  dev_percent: number
  discord: string | null
  global_fees: number
  holders: number
  image_url: string
  liquidity: number
  market: Market
  market_cap: number
  migrated_time: number | null
  name: string
  on_curve: boolean
  pool_address: string
  risks: Risk[]
  price: number
  price_sol: number
  sells: number
  snipers_percent: number
  symbol: string | null
  telegram: string | null
  token_address: string
  top_10_percent: number
  trench: TrenchType
  twitter: string
  txns: number
  volume: number
  website: string | null
}
