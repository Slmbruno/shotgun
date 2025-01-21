import { ProtocolKeys } from "../../constants/protocols"
import { MarketToken } from "../../types"

type OIStats = Partial<Record<ProtocolKeys, { value: number; change_24h: number }>>

export type OIEntry = {
  token: MarketToken
  stats: OIStats
}

export type Side = "SHORT" | "LONG" | "BOTH"
