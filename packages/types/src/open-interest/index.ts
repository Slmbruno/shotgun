import { ProtocolKeys } from "@shotgun/types/protocols"

import { MarketToken } from ".."

type OIStats = Partial<Record<ProtocolKeys, { value: number; change_24h: number }>>

export type OIEntry = {
  token: MarketToken
  stats: OIStats
}

export type Side = "SHORT" | "LONG" | "BOTH"

export type OIRanking = Record<ProtocolKeys, { value: number; change_24h: number | null }>
