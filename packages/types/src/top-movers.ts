import { TrenchData } from "./trenches"

export enum MarketCapTier {
  SMALL = "small",
  MEDIUM = "medium",
  LARGE = "large",
}

export type TopMoverData = TrenchData & {
  score: number | null
  ath_price: number
  ath_market_cap: number
  lastUpdate?: number // timestamp, updated on backend update
  originalScore?: number // to keep track of the original score before decay
}

export type TokensByTier = Record<MarketCapTier, TopMoverData[]>
