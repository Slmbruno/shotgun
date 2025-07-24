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
