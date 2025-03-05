import { PerpToken } from "../perps"
import { ProtocolKeys } from "../protocols"

export type FREntry = {
  token: PerpToken
  stats: Partial<Record<ProtocolKeys, number>>
}

export type FRRanking = Record<ProtocolKeys, number | null>
