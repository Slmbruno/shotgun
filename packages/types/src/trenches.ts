import { CurveStatus } from "./trending"

type Risk = {
  name: string
  description: string
  value: string
}

export enum Market {
  BOOP = "boop",
  PUMPFUN = "pumpfun",
  PUMPFUN_AMM = "pumpfun-amm",
  RAYDIUM = "raydium",
  RAYDIUM_LAUNCHPAD = "raydium-launchpad",
  RAYDIUM_LAUNCHPAD_BONK = "raydium-launchpad-bonk",
  RAYDIUM_CLMM = "raydium-clmm",
  RAYDIUM_CPMM = "raydium-cpmm",
  METEORA = "meteora",
  METEORA_CURVE = "meteora-curve",
  METEORA_CURVE_MOONSHOT = "meteora-curve-moonshot",
  METEORA_CURVE_JUPITER = "meteora-curve-jupiter",
  METEORA_CURVE_BAGS = "meteora-curve-bags",
  METEORA_CURVE_BELIEVE = "meteora-curve-believe",
  METEORA_CURVE_DLMM = "meteora-dlmm",
  METEORA_CURVE_DYN = "meteora-dyn",
  METEORA_CURVE_DYN_V2 = "meteora-dyn-v2",
  MOONSHOT = "moonshot",
  ORCA = "orca",
}

export const markets = Object.values(Market) as Market[]

export const marketLabelMap: Record<Market, string> = {
  [Market.BOOP]: "Boop",
  [Market.PUMPFUN]: "Pump.fun",
  [Market.PUMPFUN_AMM]: "Pump.fun AMM",
  [Market.RAYDIUM]: "Raydium",
  [Market.RAYDIUM_LAUNCHPAD]: "Raydium Launchpad",
  [Market.RAYDIUM_CPMM]: "Raydium CPMM",
  [Market.RAYDIUM_CLMM]: "Raydium CLMM",
  [Market.RAYDIUM_LAUNCHPAD_BONK]: "Bonk Launchpad",
  [Market.METEORA]: "Meteora",
  [Market.METEORA_CURVE]: "Meteora Curve",
  [Market.METEORA_CURVE_DLMM]: "Meteora DLMM",
  [Market.METEORA_CURVE_DYN_V2]: "Meteora Dyn V2",
  [Market.METEORA_CURVE_MOONSHOT]: "Moonshot",
  [Market.METEORA_CURVE_JUPITER]: "Jupiter Studio",
  [Market.METEORA_CURVE_BELIEVE]: "Believe",
  [Market.METEORA_CURVE_BAGS]: "Bags",
  [Market.METEORA_CURVE_DYN]: "Meteora Dyn",
  [Market.MOONSHOT]: "Moonit",
  [Market.ORCA]: "Orca",
}

export const marketColorMap: Record<Market, string[]> = {
  [Market.BOOP]: ["#e78c19", "#e78c19", "#e78c19"],
  [Market.PUMPFUN]: ["#53D38E", "#53D38E", "#53D38E"],
  [Market.PUMPFUN_AMM]: ["#53D38E", "#53D38E", "#53D38E"],
  [Market.RAYDIUM]: ["#B50CFB", "#3D6DFF", "#4DC5CA"],
  [Market.RAYDIUM_LAUNCHPAD]: ["#B50CFB", "#3D6DFF", "#4DC5CA"],
  [Market.RAYDIUM_CPMM]: ["#B50CFB", "#3D6DFF", "#4DC5CA"],
  [Market.RAYDIUM_CLMM]: ["#4BBCCF", "#4BBCCF", "#4BBCCF"],
  [Market.RAYDIUM_LAUNCHPAD_BONK]: ["#e78c19", "#e78c19", "#e78c19"],
  [Market.METEORA]: ["#FF9D00", "#FF6044", "#FF2189"],
  [Market.METEORA_CURVE]: ["#FF9D00", "#FF6044", "#FF2189"],
  [Market.METEORA_CURVE_DYN]: ["#FF9D00", "#FF6044", "#FF2189"],
  [Market.METEORA_CURVE_DLMM]: ["#FF9D00", "#FF6044", "#FF2189"],
  [Market.METEORA_CURVE_BAGS]: ["#FF9D00", "#FF6044", "#FF2189"],
  [Market.METEORA_CURVE_DYN_V2]: ["#FF9D00", "#FF6044", "#FF2189"],
  [Market.METEORA_CURVE_MOONSHOT]: ["#DEFE18", "#DEFE18", "#DEFE18"],
  [Market.METEORA_CURVE_JUPITER]: ["#FF997C", "#FF997C", "#FF997C"],
  [Market.METEORA_CURVE_BELIEVE]: ["#00D945", "#00D945", "#00D945"],
  [Market.MOONSHOT]: ["#FF88FE", "#FF77FF", "#FF67FF"],
  [Market.ORCA]: ["#000000", "#000000", "#000000"],
}

export const marketImageMap: Record<Market, string> = {
  [Market.BOOP]: "/markets/with-border/boop.svg",
  [Market.PUMPFUN]: "/markets/with-border/pumpdotfun.svg",
  [Market.PUMPFUN_AMM]: "/markets/with-border/pumpdotfun.svg",
  [Market.RAYDIUM]: "/markets/with-border/raydium.svg",
  [Market.RAYDIUM_LAUNCHPAD]: "/markets/with-border/launch_lab.svg",
  [Market.RAYDIUM_CPMM]: "/markets/with-border/raydium.svg",
  [Market.RAYDIUM_CLMM]: "/markets/with-border/raydium.svg",
  [Market.RAYDIUM_LAUNCHPAD_BONK]: "/markets/with-border/bonk.svg",
  [Market.METEORA]: "/markets/with-border/meteora.svg",
  [Market.METEORA_CURVE]: "/markets/with-border/meteora.svg",
  [Market.METEORA_CURVE_DYN]: "/markets/with-border/meteora.svg",
  [Market.METEORA_CURVE_DLMM]: "/markets/with-border/meteora.svg",
  [Market.METEORA_CURVE_DYN_V2]: "/markets/with-border/meteora.svg",
  [Market.METEORA_CURVE_MOONSHOT]: "/markets/with-border/moonshot.svg",
  [Market.METEORA_CURVE_JUPITER]: "/markets/with-border/jup_studio.svg",
  [Market.METEORA_CURVE_BELIEVE]: "/markets/with-border/believe.svg",
  [Market.METEORA_CURVE_BAGS]: "/markets/with-border/bags.svg",
  [Market.MOONSHOT]: "/markets/with-border/moonit.svg",
  [Market.ORCA]: "/markets/with-border/orca.svg",
}

export const marketGraduatedImageMap: Record<Market, string> = {
  [Market.BOOP]: "/markets/graduated/with-border/boop.svg",
  [Market.PUMPFUN]: "/markets/graduated/with-border/pumpdotfun.svg",
  [Market.PUMPFUN_AMM]: "/markets/graduated/with-border/pumpdotfun.svg",
  [Market.RAYDIUM]: "/markets/graduated/with-border/raydium.svg",
  [Market.RAYDIUM_LAUNCHPAD]: "/markets/graduated/with-border/launch_lab.svg",
  [Market.RAYDIUM_CPMM]: "/markets/graduated/with-border/raydium.svg",
  [Market.RAYDIUM_CLMM]: "/markets/graduated/with-border/raydium.svg",
  [Market.RAYDIUM_LAUNCHPAD_BONK]: "/markets/graduated/with-border/bonk.svg",
  [Market.METEORA]: "/markets/graduated/with-border/meteora.svg",
  [Market.METEORA_CURVE]: "/markets/graduated/with-border/meteora.svg",
  [Market.METEORA_CURVE_DYN]: "/markets/graduated/with-border/meteora.svg",
  [Market.METEORA_CURVE_DLMM]: "/markets/graduated/with-border/meteora.svg",
  [Market.METEORA_CURVE_DYN_V2]: "/markets/graduated/with-border/meteora.svg",
  [Market.METEORA_CURVE_MOONSHOT]: "/markets/graduated/with-border/moonshot.svg",
  [Market.METEORA_CURVE_JUPITER]: "/markets/graduated/with-border/jup_studio.svg",
  [Market.METEORA_CURVE_BELIEVE]: "/markets/graduated/with-border/believe.svg",
  [Market.METEORA_CURVE_BAGS]: "/markets/graduated/with-border/bags.svg",
  [Market.MOONSHOT]: "/markets/graduated/with-border/moonit.svg",
  [Market.ORCA]: "/markets/graduated/with-border/orca.svg",
}

export type TrenchData = {
  buys: number
  created_time: number
  curve_percent: number | null
  dev_percent: number
  discord: string | null
  global_fees: number
  holders: number
  dex_paid: boolean
  insiders_percent: number
  image_url: string
  liquidity: number
  market: Market
  dev_migrations: number
  market_cap: number
  migrated_time: number | null
  name: string
  pool_address: string
  risk: {
    snipers_percent: number
    risks: Risk[]
    insiders_percent: number
    top_10_percent: number
    score: number
    rugged: boolean
  }
  price: number
  decimals: number | null
  price_sol: number
  sells: number
  symbol: string | null
  telegram: string | null
  snipers_percent: number
  token_address: string
  top_10_percent: number
  curve_status: CurveStatus
  twitter: string
  txns: number
  volume: number
  website: string | null
}
