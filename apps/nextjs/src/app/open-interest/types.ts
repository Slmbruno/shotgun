import { MarketToken } from "@shotgun/types"

import { ProtocolKeys } from "../../constants/protocols"

type OIStats = Partial<Record<ProtocolKeys, { value: number; change_24h: number }>>

export type OIEntry = {
  token: MarketToken
  stats: OIStats
}

export type Side = "SHORT" | "LONG" | "BOTH"
