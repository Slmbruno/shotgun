import { ProtocolKeys } from '../../constants/markets'
import { MarketToken } from '../../types'

type OIStats = {
  [key in ProtocolKeys]?: {
    value: number
    change_24h: number
  }
}

export type OIEntry = {
  token: MarketToken
  stats: OIStats
}

export type Side = 'SHORT' | 'LONG' | 'BOTH'
