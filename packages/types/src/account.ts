export type Wallet = {
  apiKey: string
  createdAt: number
  address: string
  balance: number
  name?: string
  custodial?: boolean
}

export type UserProfile = {
  _id: string
  email: string
  name: string
  profile_pic: string
  created_at: number
  last_logged_at: number
}
