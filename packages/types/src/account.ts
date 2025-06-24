import { ChainKeys } from "./chains"

export type Wallet = {
  id: string
  chain: ChainKeys
  address: string
  wallet_name: string
}

export type UserProfile = {
  id: string
  email: string
  name: string
  settings: string
  profile_pic: string
  created_at: number
  last_logged_at: number
  tags: string[]
  wallet: {
    address: `0x${string}`
    private_key: string
  }
}
