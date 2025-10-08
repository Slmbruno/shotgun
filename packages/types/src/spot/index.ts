import { ChainKeys } from "../chains"
import { OrderType } from "../execution"

export type SpotToken = {
  denom: string | null
  image: string | null
  chain: ChainKeys
  token_address: string
  decimals: number | null
}

export type Spot = {
  avg_buy_amount: number
  last_trade: number
  number_buys: number
  number_sells: number
  pnl: number
  roi: number
  runtime: number
  total_trades: number
  wallet_address: string
  win_rate: number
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
  AVG_ORDER = "avg_buy_amount",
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

type UsdSol = {
  usd: number
  sol: number | null
}

type TradeTokenInfo = {
  name: string | null
  symbol: string | null
  image: string | null
  decimals: number | null
}

export type SpotTransaction = {
  tx: string
  kind: OrderType
  token_address: string
  token_info: TradeTokenInfo | null
  amount: number
  price: UsdSol
  volume: UsdSol
  wallet: string
  time: number
  program: string
  pools: string[]
}

type IntervalStats = {
  vb: number // volume buy
  vs: number // volume sell
  tb: number // txs buy count
  ts: number // txs sell count
  pc: number // price change %
}

export type PoolStatsTimeframe = "5m" | "1h" | "6h" | "24h"

export type PoolStats = {
  "5m": IntervalStats
  "1h": IntervalStats
  "6h": IntervalStats
  "24h": IntervalStats
}

export type Kol = {
  mainWallet: string
  wallets: string[]
  avatar: string
  name: string
  twitter: string
  telegram: string
}
