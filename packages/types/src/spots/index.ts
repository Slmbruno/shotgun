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
  realized_pnl: number | null
  realized_roi: number | null
  unrealized_pnl: number | null
  unrealized_roi: number | null
  buy_avg: number
  sell_avg: number
  number_buys: number
  number_sells: number
  moonshot: boolean
  holdings: number
  holdings_in_usd: number

  avg_buy_price?: number
  avg_sell_price?: number
}
