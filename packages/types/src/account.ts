export type Wallet = {
  id: string
  chain: string
  address: string
  wallet_name: string

  // apiKey: string
  // createdAt: number
  // address: string
  // balance: number
  // name?: string
  // custodial?: boolean
}

export type UserProfile = {
  id: string
  email: string
  execution: {
    user_id: string
    organization_id: string
  }
  name: string
  settings: string
  profile_pic: string
  created_at: number
  last_logged_at: number
  tags: string[]
}
