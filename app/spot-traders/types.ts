export type Spot = {
  wallet_address: string
  losses: number
  realized_pnl: number
  unrealized_pnl: number
  realized_roi: number
  unrealized_roi: number
  average_order: number
  average_volume: number
  orders: number
  win_rate: number
}

type Action = {
  wallet_address: string
  token_address: string
  block_number: number
  action_type: "BUY" | "SELL"
  amount: number
  price: number
  timestamp: number
}

export type TokenAction = {
  wallet_address: string
  token_address: string
  current_amount: number
  current_amount_avg_price_sum: number
  buy_amount: number
  sell_amount: number
  avg_buy_price_sum: number
  avg_sell_price_sum: number
  number_buys: number
  number_sells: number
  first_action_timestamp: number
  last_action_timestamp: number
  actions: Action[]
}
