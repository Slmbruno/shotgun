import { PerpsProtocolKeys } from "../protocols"

export interface PerpToken {
  denom: string
  id: string
  image?: string | null
  name: string
  price: number | null
  price_24h_change: number
}

export enum PerpsFilterKey {
  // trader & tier specific
  PNL = "pnl",
  TOTAL_GAIN = "total_gain",
  TOTAL_LOSS = "total_loss",
  AVG_VOLUME = "avg_volume",
  ROI = "roi",
  MIN_ROI = "min_roi",
  MAX_ROI = "max_roi",
  TRADE_COUNT = "trade_count",
  WINS = "wins",
  LOSSES = "losses",
  WIN_RATE = "win_rate",
  PROFIT_RATE = "profit_rate",
  WIN_LOSS_RATIO = "win_loss_ratio",
  ORDER_POS_RATIO = "order_pos_ratio",
  PNL_RATIO = "pnl_ratio",
  PROFIT_FACTOR = "profit_factor",
  AVG_LEVERAGE = "avg_leverage",
  MIN_LEVERAGE = "min_leverage",
  MAX_LEVERAGE = "max_leverage",
  AVG_DURATION = "avg_duration",
  MIN_DURATION = "min_duration",
  MAX_DURATION = "max_duration",
  MAX_DRAWDOWN = "max_drawdown",
  MAX_DRAWDOWN_PNL = "max_drawdown_pnl",

  // trader specific
  FIRST_OPEN_TRADE = "first_open_trade",
  LAST_CLOSED_TRADE = "last_closed_trade",
}

export type TokenPerformance = {
  token?: PerpToken
  protocol: PerpsProtocolKeys
  wallet_address: string
  token_denom: string
  pnl: number
  roi: number
  avg_volume: number
  avg_leverage: number
  trade_count: number
}
