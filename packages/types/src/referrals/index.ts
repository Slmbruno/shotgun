export type UserReferralStats = {
  address: string | null
  user_registered: number
  total_orders: number
  total_volume: number
  total_fees: number
  tier: number
}

export const referralsSorting = [
  "total_orders",
  "total_points",
  "total_users",
  "total_volume",
] as const

export type ReferralStats = {
  users_registered: number
  total_orders: number
  total_volume: number
  total_fees: number
}

export type ReferralsSorting = (typeof referralsSorting)[number]

export type ReferralTimeSeries = Record<string, { first_tier: number; second_tier: number }>
