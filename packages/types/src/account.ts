export type Wallet = {
  id: string
  chain: string
  address: string
  wallet_name: string
}

export type UserProfile = {
  id: string
  email: string
  execution: {
    user_id: string
    organization_id: string
  } | null
  name: string
  settings: string
  profile_pic: string
  created_at: number
  last_logged_at: number
  tags: string[]
}
