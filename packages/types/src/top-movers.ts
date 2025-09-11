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
}

export type TokensByTier = Record<MarketCapTier, TopMoverData[]>
