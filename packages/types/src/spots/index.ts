import { Token } from ".."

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
  token: Token
  realized_pnl: number | null
  realized_roi: number | null
  unrealized_pnl: number | null
  unrealized_roi: number | null
  buy_avg: number
  sell_avg: number
  number_buys: number
  number_sells: number
  moonshot: boolean

  holdings_usd?: number
  holdings?: number
  avg_buy_price?: number
  avg_sell_price?: number
}
