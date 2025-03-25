export type UserReferralStats = {
  tier: string
  wallet_address: string
  date_registered: string
  total_users: number
  total_orders: number
  total_volume: number
  total_points: number
}

export const referralsSorting = [
  "total_orders",
  "total_points",
  "total_users",
  "total_volume",
] as const

export type ReferralsSorting = (typeof referralsSorting)[number]

export type ReferralTimeSeries = Record<string, { first_tier: number; second_tier: number }>
