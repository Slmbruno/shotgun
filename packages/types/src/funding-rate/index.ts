import { MarketToken } from ".."
import { ProtocolKeys } from "../protocols"

export type FREntry = {
  token: MarketToken
  stats: Partial<Record<ProtocolKeys, number>>
}

export type FRRanking = Record<ProtocolKeys, number | null>
