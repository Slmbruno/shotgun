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

export type HyperLiquidTrade = {
  coin: string
  direction: string
  duration_mins: number
  end_time: string
  net_pnl: number
  num_fills: number
  pnl: number
  start_time: string
  total_fee: number
}

export enum HyperLiquidSide {
  SHORT = "A", // A = Ask = Short
  LONG = "B", // B = Bid = Buy
}

export type UserFill = {
  cloid: string
  closedPnl: string
  coin: string
  crossed: boolean
  dir: "Open Long" | "Close Short" | "Close Long" | "Open Short" | "Long > Short" | "Buy" | "Sell"
  fee: string
  feeToken: string
  hash: string
  oid: number
  px: string
  side: HyperLiquidSide
  startPosition: string
  sz: string // size
  tid: number
  time: number
}

export type HyperStats = {
  all_trades: HyperLiquidTrade[]
  best_trades: HyperLiquidTrade[]
  biggest_trades: HyperLiquidTrade[]
  completed_trade_pnl: {
    fees: number
    long_pnl: number
    net: number
    pnl: number
    short_pnl: number
  }
  duration_stats: {
    avg_duration_minutes: number
    median_duration_minutes: number
    q1_duration_minutes: number
    q3_duration_minutes: number
  }
  end_date: string | null
  start_date: string | null
  stats_per_asset: Record<
    string,
    {
      Net_PnL: number
      Number_of_Trades: number
      Total_Fees: number
      Total_PnL: number
    }
  >
}

type Position = {
  coin: string
  cumFunding: { allTime: string; sinceOpen: string; sinceChange: string }
  entryPx: string
  leverage: { type: string; value: number }
  liquidationPx: string | null
  marginUsed: string
  maxLeverage: number
  positionValue: string
  returnOnEquity: string
  szi: string // signed size  => positive for long, negative for short
  unrealizedPnl: string
}

export type AssetPosition = {
  position: Position
  type: string
}
