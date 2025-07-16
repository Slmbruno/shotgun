import { ProtocolKeys } from "./protocols"
import { TokenInfo } from "./trending"

export type SearchTokenData = {
  token_address: string
  pool_address: string
  symbol: string
  name: string
  image_url?: string
  created_time: number
  market_cap: number
  liquidity: number
  volume: number
  price: number
}

export type SearchWalletData = {
  wallet: string
  protocol: ProtocolKeys
}

export type SearchResponse =
  | { type: "wallet"; data: SearchWalletData }
  | { type: "token"; data: TokenInfo & { holders: number } }
