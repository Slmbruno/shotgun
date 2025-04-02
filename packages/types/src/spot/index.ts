import { ChainKeys } from "../chains"

export type SpotToken = {
  denom: string | null
  image: string | null
  chain: ChainKeys
  token_address: string
}

export type Spot = {
  wallet_address: string
  pnl: number
  roi: number
  avg_order: number
  number_buys: number
  number_sells: number
  total_trades: number
  win_rate: number
  runtime: number
  last_trade: number
  profit_rate: number
}

export type TokenAction = {
  wallet_address: string
  token: SpotToken
  realized_pnl: number
  realized_roi: number
  unrealized_pnl: number
  unrealized_roi: number
  buy_amount: number
  sell_amount: number
  avg_buy_amount: number
  avg_sell_amount: number
  number_buys: number
  number_sells: number
  moonshot: boolean
  holdings_amount: number
  holdings_in_usd: number
  avg_buy_price: number
  avg_sell_price: number
  first_entry_size: number
  first_entry_price: number
  first_action_timestamp: number
  thirty_day_txs: {
    buy: number
    sell: number
  }
}

export type TradeActivity = {
  chain: ChainKeys
  wallet_address: string
  token: SpotToken
  transaction_id: string
  block_number: number
  block_time: number
  action_type: "BUY" | "SELL"
  amount: number
  price: number
}

export enum SpotFilterKey {
  PNL = "pnl",
  ROI = "roi",
  WIN_RATE = "win_rate",
  AVG_ORDER = "avg_order",
  TOTAL_TRADES = "total_trades",
  LAST_ACTION_TIMESTAMP = "last_action_timestamp",
}

export const spotFilterMap: Record<SpotFilterKey, string> = {
  [SpotFilterKey.PNL]: "PnL",
  [SpotFilterKey.ROI]: "ROI",
  [SpotFilterKey.WIN_RATE]: "Win Rate",
  [SpotFilterKey.AVG_ORDER]: "Avg. Order",
  [SpotFilterKey.TOTAL_TRADES]: "Total Trades",
  [SpotFilterKey.LAST_ACTION_TIMESTAMP]: "Last Trade",
}
