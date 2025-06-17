import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { PerpToken } from "../perps"

type OIStats = Partial<Record<PerpsProtocolKeys, { value: number; change_24h: number }>>

export type OIEntry = {
  token: PerpToken
  stats: OIStats
}

export type Side = "SHORT" | "LONG" | "BOTH"

export type OIRanking = Record<PerpsProtocolKeys, { value: number; change_24h: number | null }>
