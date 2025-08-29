import { ChainKeys } from "./chains"

export type Wallet = {
  chain: ChainKeys
  address: string
  wallet_name: string
}

export type UserProfile = {
  email: string
  id: string
  name: string
  profile_pic: string
  created_at: number
  session_id: string
  settings: string
  tags: string[]
}

export type UserTradeForChart = {
  type: "buy" | "sell"
  price_usd: number
  volume_usd: number
  time: number
  wallet: string
  tx: string
  tokenAddress: string
}
