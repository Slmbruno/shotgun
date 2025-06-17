import { PerpToken } from "../perps"
import { PerpsProtocolKeys } from "../protocols"

export type FREntry = {
  token: PerpToken
  stats: Partial<Record<PerpsProtocolKeys, number>>
}

export type FRRanking = Record<PerpsProtocolKeys, number | null>
