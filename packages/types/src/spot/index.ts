import { ChainKeys } from "../chains"

export type SpotToken = {
  denom: string
  image: string
  chain: ChainKeys
  token_address: string
}

export type Spot = {
  wallet_address: string
  pnl: number
  roi: number
  avg_order: number
  total_trades: number
  win_rate: number
  runtime: number
  last_trade: number
  avg_volume?: number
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
  buy_avg_amount: number
  sell_avg_amount: number
  number_buys: number
  number_sells: number
  moonshot: boolean
  holdings_amount: number
  holdings_in_usd: number
  buy_avg_price: number
  sell_avg_price: number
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
  block_number: number
  block_time: number
  action_type: string
  amount: number
  price: number
}
