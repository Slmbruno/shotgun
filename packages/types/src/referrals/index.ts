export type UserReferralStats = {
  address: string | null
  user_registered: number
  total_orders: number
  total_volume: number
  total_fees: number
  affiliate_code: string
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
  affiliate_code: string
}

export enum ReferralTier {
  DAY = "1d",
  WEEK = "7d",
  TWO_WEEKS = "14d",
  MONTH = "30d",
  THREE_MONTHS = "90d",
  ALL_TIME = "all",
}

export const referralTierLabelMap = {
  [ReferralTier.DAY]: "1 d",
  [ReferralTier.WEEK]: "7 d",
  [ReferralTier.TWO_WEEKS]: "14 d",
  [ReferralTier.MONTH]: "30 d",
  [ReferralTier.THREE_MONTHS]: "90 d",
  [ReferralTier.ALL_TIME]: "All Time",
}

export type ReferralsSorting = (typeof referralsSorting)[number]

export type ReferralTimeSeries = Record<
  string,
  { first_tier: number | null; second_tier: number | null }
>
