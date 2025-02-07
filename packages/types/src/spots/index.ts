import { ChainKeys } from "../chains"

export type SpotToken = {
  denom: string
  name: string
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
  avg_volume?: number
}

export type TokenAction = {
  wallet_address: string
  token: SpotToken
  realized_pnl: number
  realized_roi: number
  unrealized_pnl: number
  unrealized_roi: number
  buy_avg_amount: number
  sell_avg_amount: number
  number_buys: number
  number_sells: number
  moonshot: boolean
  holdings_amount: number
  holdings_in_usd: number
  buy_avg_price: number
  sell_avg_price: number
}
