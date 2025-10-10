import { CurveStatus, TokenFees } from "./trending"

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
  HEAVEN = "heaven",
  UNKNOWN = "unknown",
}

type MarketGroup = {
  label: string
  markets: Market[]
}
export const marketGroups: MarketGroup[] = [
  {
    label: "Pump.fun",
    markets: [Market.PUMPFUN, Market.PUMPFUN_AMM],
  },
  {
    label: "Raydium",
    markets: [Market.RAYDIUM, Market.RAYDIUM_CPMM, Market.RAYDIUM_CLMM],
  },
  {
    label: "Raydium Launchlab",
    markets: [Market.RAYDIUM_LAUNCHPAD],
  },
  {
    label: "Dynamic BC",
    markets: [Market.METEORA_CURVE_DYN_V2, Market.METEORA_CURVE_DLMM, Market.METEORA_CURVE_DYN],
  },
  {
    label: "Meteora",
    markets: [Market.METEORA, Market.METEORA_CURVE],
  },
  {
    label: "Bonk",
    markets: [Market.RAYDIUM_LAUNCHPAD_BONK],
  },
  {
    label: "Jupiter Studio",
    markets: [Market.METEORA_CURVE_JUPITER],
  },
  {
    label: "Moonshot",
    markets: [Market.METEORA_CURVE_MOONSHOT],
  },
  {
    label: "Bags",
    markets: [Market.METEORA_CURVE_BAGS],
  },
  {
    label: "Believe",
    markets: [Market.METEORA_CURVE_BELIEVE],
  },
  {
    label: "Moonit",
    markets: [Market.MOONSHOT],
  },
  {
    label: "Boop",
    markets: [Market.BOOP],
  },
  {
    label: "Orca",
    markets: [Market.ORCA],
  },
  {
    label: "Heaven",
    markets: [Market.HEAVEN],
  },
]

export type MarketInfo = {
  label: string
  color: string[]
  image: string
  graduatedImage: string
}

export const marketInfoMap: Record<Market, MarketInfo> = {
  [Market.BOOP]: {
    label: "Boop",
    color: ["#e78c19", "#e78c19", "#e78c19"],
    image: "/markets/with-border/boop.svg",
    graduatedImage: "/markets/graduated/with-border/boop.svg",
  },
  [Market.PUMPFUN]: {
    label: "Pump.fun",
    color: ["#53D38E", "#53D38E", "#53D38E"],
    image: "/markets/with-border/pumpdotfun.svg",
    graduatedImage: "/markets/graduated/with-border/pumpdotfun.svg",
  },
  [Market.PUMPFUN_AMM]: {
    label: "Pump.fun AMM",
    color: ["#53D38E", "#53D38E", "#53D38E"],
    image: "/markets/with-border/pumpdotfun.svg",
    graduatedImage: "/markets/graduated/with-border/pumpdotfun.svg",
  },
  [Market.RAYDIUM]: {
    label: "Raydium",
    color: ["#B50CFB", "#3D6DFF", "#4DC5CA"],
    image: "/markets/with-border/raydium.svg",
    graduatedImage: "/markets/graduated/with-border/raydium.svg",
  },
  [Market.RAYDIUM_LAUNCHPAD]: {
    label: "Raydium Launchpad",
    color: ["#B50CFB", "#3D6DFF", "#4DC5CA"],
    image: "/markets/with-border/launch_lab.svg",
    graduatedImage: "/markets/graduated/with-border/launch_lab.svg",
  },
  [Market.RAYDIUM_CPMM]: {
    label: "Raydium CPMM",
    color: ["#B50CFB", "#3D6DFF", "#4DC5CA"],
    image: "/markets/with-border/raydium.svg",
    graduatedImage: "/markets/graduated/with-border/raydium.svg",
  },
  [Market.RAYDIUM_CLMM]: {
    label: "Raydium CLMM",
    color: ["#4BBCCF", "#4BBCCF", "#4BBCCF"],
    image: "/markets/with-border/raydium.svg",
    graduatedImage: "/markets/graduated/with-border/raydium.svg",
  },
  [Market.RAYDIUM_LAUNCHPAD_BONK]: {
    label: "Bonk Launchpad",
    color: ["#e78c19", "#e78c19", "#e78c19"],
    image: "/markets/with-border/bonk.svg",
    graduatedImage: "/markets/graduated/with-border/bonk.svg",
  },
  [Market.METEORA_CURVE]: {
    label: "Meteora Curve",
    color: ["#FF9D00", "#FF6044", "#FF2189"],
    image: "/markets/with-border/meteora.svg",
    graduatedImage: "/markets/graduated/with-border/meteora.svg",
  },
  [Market.METEORA]: {
    label: "Meteora",
    color: ["#FF9D00", "#FF6044", "#FF2189"],
    image: "/markets/with-border/meteora.svg",
    graduatedImage: "/markets/graduated/with-border/meteora.svg",
  },
  [Market.METEORA_CURVE_DLMM]: {
    label: "Meteora DLMM",
    color: ["#FF9D00", "#FF6044", "#FF2189"],
    image: "/markets/with-border/meteora.svg",
    graduatedImage: "/markets/graduated/with-border/meteora.svg",
  },
  [Market.METEORA_CURVE_DYN_V2]: {
    label: "Meteora Dyn V2",
    color: ["#FF9D00", "#FF6044", "#FF2189"],
    image: "/markets/with-border/meteora.svg",
    graduatedImage: "/markets/graduated/with-border/meteora.svg",
  },
  [Market.METEORA_CURVE_MOONSHOT]: {
    label: "Moonshot",
    color: ["#FF88FE", "#FF77FF", "#FF67FF"],
    image: "/markets/with-border/moonshot.svg",
    graduatedImage: "/markets/graduated/with-border/moonshot.svg",
  },
  [Market.METEORA_CURVE_JUPITER]: {
    label: "Jupiter Studio",
    color: ["#FF997C", "#FF997C", "#FF997C"],
    image: "/markets/with-border/jup_studio.svg",
    graduatedImage: "/markets/graduated/with-border/jup_studio.svg",
  },
  [Market.METEORA_CURVE_BELIEVE]: {
    label: "Believe",
    color: ["#00D945", "#00D945", "#00D945"],
    image: "/markets/with-border/believe.svg",
    graduatedImage: "/markets/graduated/with-border/believe.svg",
  },
  [Market.METEORA_CURVE_BAGS]: {
    label: "Bags",
    color: ["#FF9D00", "#FF6044", "#FF2189"],
    image: "/markets/with-border/bags.svg",
    graduatedImage: "/markets/graduated/with-border/bags.svg",
  },
  [Market.METEORA_CURVE_DYN]: {
    label: "Meteora Dyn",
    color: ["#FF9D00", "#FF6044", "#FF2189"],
    image: "/markets/with-border/meteora.svg",
    graduatedImage: "/markets/graduated/with-border/meteora.svg",
  },
  [Market.MOONSHOT]: {
    label: "Moonit",
    color: ["#DEFE18", "#DEFE18", "#DEFE18"],
    image: "/markets/with-border/moonit.svg",
    graduatedImage: "/markets/graduated/with-border/moonit.svg",
  },
  [Market.ORCA]: {
    label: "Orca",
    color: ["#FFD15C", "#FFD15C", "#FFD15C"],
    image: "/markets/with-border/orca.svg",
    graduatedImage: "/markets/graduated/with-border/orca.svg",
  },
  [Market.HEAVEN]: {
    label: "Heaven",
    color: ["#D9DBDC", "#D9DBDC", "#D9DBDC"],
    image: "/markets/with-border/Heaven.svg",
    graduatedImage: "/markets/graduated/with-border/Heaven.svg",
  },
  [Market.UNKNOWN]: {
    label: "Unknown",
    color: ["#000000", "#000000", "#000000"],
    image: "/markets/with-border/unknown.svg",
    graduatedImage: "/markets/graduated/with-border/unknown.svg",
  },
}

type DevFunding = {
  wa: string // wallet_address
  fa: string | null // funder_address
  ft: number // unix timestamp, fund_time
  tx: string // tx_hash
  a: number // sol_amount
}

type Risks = {
  score: number
  risks: Risk[]
  rugged: boolean
  dev_percent: number
  top_10_percent: number
  snipers_percent: number
  insiders_percent: number
  snipers: string[]
  insiders: string[]
}

type TokenKOLStats = {
  bought: number
  sold: number
  buys: number
  sells: number
  total: number
  holders: number
}

type PumpfunLivestream = {
  is_live: boolean
  viewers: number
  stream_start_ts: number | null
  avatar: string | null
}

export type TrenchData = {
  buys: number
  created_time: number
  curve_percent: number | null
  curve_status: CurveStatus
  decimals: number | null
  dev_address: string | null
  dev_funding: DevFunding | null
  dev_migrations: number
  dev_percent: number
  dex_paid: boolean
  discord: string | null
  global_fees: TokenFees
  holders: number
  image_url: string
  insiders_percent: number
  kol_stats: TokenKOLStats | null
  liquidity: number
  livestream: PumpfunLivestream | null
  market_cap: number
  market: Market
  migrated_time: number | null
  name: string
  pool_address: string
  price_sol: number
  price: number
  risk: Risks | null
  sells: number
  snipers_percent: number
  symbol: string | null
  telegram: string | null
  token_address: string
  top_10_percent: number
  twitter: string
  txns: number
  volume: number
  website: string | null
}
