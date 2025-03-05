import { ProtocolKeys } from "@shotgun/types/protocols"

import { PerpToken } from "../perps"

type OIStats = Partial<Record<ProtocolKeys, { value: number; change_24h: number }>>

export type OIEntry = {
  token: PerpToken
  stats: OIStats
}

export type Side = "SHORT" | "LONG" | "BOTH"

export type OIRanking = Record<ProtocolKeys, { value: number; change_24h: number | null }>
