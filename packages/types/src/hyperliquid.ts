export enum HyperLiquidTier {
  // DAY = "day",
  // WEEK = "week",
  // MONTH = "month",
  // ALL_TIME = "alltime",
  PERP_DAY = "perpDay",
  PERP_WEEK = "perpWeek",
  PERP_MONTH = "perpMonth",
  PERP_ALL_TIME = "perpAllTime",
}

export const hyperLiquidTierLabelMap = {
  [HyperLiquidTier.PERP_DAY]: "Day",
  [HyperLiquidTier.PERP_WEEK]: "Week",
  [HyperLiquidTier.PERP_MONTH]: "Month",
  [HyperLiquidTier.PERP_ALL_TIME]: "All Time",
}

export const chartTiers = ["1d", "7d", "30d", "max"] as const
export type PerpsTier = (typeof chartTiers)[number]
