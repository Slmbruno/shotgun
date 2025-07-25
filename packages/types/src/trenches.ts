import { CurveStatus } from "./trending"

type Risk = {
  name: string
  description: string
  value: string
}

export type Market =
  | "boop"
  | "pumpfun"
  | "pumpfun-amm"
  | "raydium"
  | "raydium-launchpad"
  | "raydium-launchpad-bonk"
  | "raydium-clmm"
  | "raydium-cpmm"
  | "meteora"
  | "meteora-curve"
  | "meteora-curve-moonshot"
  | "meteora-curve-jupiter"
  | "meteora-curve-believe"
  | "meteora-curve-bags"
  | "meteora-dyn"
  | "meteora-dlmm"
  | "meteora-dyn-v2"
  | "moonshot"
  | "orca"
  | ""

export const marketLabelMap: Record<Market, string> = {
  pumpfun: "Pump.fun",
  "pumpfun-amm": "Pump.fun AMM",
  raydium: "Raydium",
  "raydium-launchpad": "Raydium Launchpad",
  "raydium-cpmm": "Raydium CPMM",
  "raydium-clmm": "Raydium CLMM",
  "raydium-launchpad-bonk": "Bonk Launchpad",
  meteora: "Meteora",
  "meteora-curve": "Meteora Curve",
  "meteora-dlmm": "Meteora DLMM",
  "meteora-dyn-v2": "Meteora Dyn V2",
  "meteora-curve-moonshot": "Moonshot",
  "meteora-curve-jupiter": "Jupiter Studio",
  "meteora-curve-believe": "Believe",
  "meteora-curve-bags": "Bags",
  "meteora-dyn": "Meteora Dyn",
  moonshot: "Moonit",
  boop: "Boop",
  orca: "Orca",
  "": "Unknown",
}

export const marketColorMap: Record<Market, string[]> = {
  boop: ["#e78c19", "#e78c19", "#e78c19"],
  pumpfun: ["#53D38E", "#53D38E", "#53D38E"],
  "pumpfun-amm": ["#53D38E", "#53D38E", "#53D38E"],
  raydium: ["#B50CFB", "#3D6DFF", "#4DC5CA"],
  "raydium-launchpad": ["#B50CFB", "#3D6DFF", "#4DC5CA"],
  "raydium-cpmm": ["#B50CFB", "#3D6DFF", "#4DC5CA"],
  "raydium-clmm": ["#4BBCCF", "#4BBCCF", "#4BBCCF"],
  "raydium-launchpad-bonk": ["#e78c19", "#e78c19", "#e78c19"],
  meteora: ["#FF9D00", "#FF6044", "#FF2189"],
  "meteora-curve": ["#FF9D00", "#FF6044", "#FF2189"],
  "meteora-dyn": ["#FF9D00", "#FF6044", "#FF2189"],
  "meteora-dlmm": ["#FF9D00", "#FF6044", "#FF2189"],
  "meteora-curve-bags": ["#FF9D00", "#FF6044", "#FF2189"],
  "meteora-dyn-v2": ["#FF9D00", "#FF6044", "#FF2189"],
  "meteora-curve-moonshot": ["#DEFE18", "#DEFE18", "#DEFE18"],
  "meteora-curve-jupiter": ["#FF997C", "#FF997C", "#FF997C"],
  "meteora-curve-believe": ["#00D945", "#00D945", "#00D945"],
  moonshot: ["#FF88FE", "#FF77FF", "#FF67FF"],
  orca: ["#000000", "#000000", "#000000"],
  "": ["#000000", "#000000", "#000000"],
}

export const marketImageMap: Record<Market, string> = {
  boop: "/markets/boop.svg",
  pumpfun: "/markets/pumpdotfun.svg",
  "pumpfun-amm": "/markets/pumpdotfun.svg",
  raydium: "/markets/raydium.svg",
  "raydium-launchpad": "/markets/raydium.svg",
  "raydium-cpmm": "/markets/raydium.svg",
  "raydium-clmm": "/markets/raydium.svg",
  "raydium-launchpad-bonk": "/markets/bonk.svg",
  meteora: "/markets/meteora.svg",
  "meteora-curve": "/markets/meteora.svg",
  "meteora-dyn": "/markets/meteora.svg",
  "meteora-dlmm": "/markets/meteora.svg",
  "meteora-dyn-v2": "/markets/meteora.svg",
  "meteora-curve-moonshot": "/markets/moonshot.svg",
  "meteora-curve-jupiter": "/markets/jup_studio.svg",
  "meteora-curve-believe": "/markets/believe.svg",
  "meteora-curve-bags": "/markets/bags.svg",
  moonshot: "/markets/moonit.svg",
  orca: "/markets/orca.svg",
  "": "/markets/unknown.svg",
}

export type TrenchData = {
  buys: number
  created_time: number
  curve_percent: number | null
  dev_percent: number
  discord: string | null
  global_fees: number
  holders: number
  insiders_percent: number
  image_url: string
  liquidity: number
  market: Market
  dev_migrations: number
  market_cap: number
  migrated_time: number | null
  name: string
  pool_address: string
  risks: Risk[]
  price: number
  decimals: number | null
  price_sol: number
  sells: number
  snipers_percent: number
  symbol: string | null
  telegram: string | null
  token_address: string
  top_10_percent: number
  curve_status: CurveStatus | null
  twitter: string
  txns: number
  volume: number
  website: string | null
}
