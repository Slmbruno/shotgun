import { TraderType } from ".."
import { PerpsProtocolKeys, SpotProtocolKeys } from "../protocols"

type FavoriteBase = {
  _id: string
  // user_id: string
  wallet: string
  name?: string
  extra?: Record<string, unknown>
}

type FavoriteSpot = {
  type: TraderType.SPOT
  protocol: SpotProtocolKeys
} & FavoriteBase

type FavoritePerps = {
  type: TraderType.PERPS
  protocol: PerpsProtocolKeys
} & FavoriteBase

export type Favorite = FavoriteSpot | FavoritePerps

export type FavoritesList = {
  _id: string
  // user_id: string
  name: string
  type: TraderType.SPOT | TraderType.PERPS
  favorites: string[]
}
