export type PortfolioToken = {
  holding: number
  held: number
  sold: number
  sold_usd: number
  realized: number
  unrealized: number
  total: number
  total_sold: number
  total_invested: number
  average_buy_amount: number
  current_value: number
  cost_basis: number
  roi: number
  unrealized_roi: number
  first_buy_time: number
  last_buy_time: number
  last_sell_time: number
  last_trade_time: number
  buy_transactions: number
  sell_transactions: number
  total_transactions: number
}

export type PortfolioSummary = {
  realized: number
  unrealized: number
  total: number
  total_invested: number
  average_buy_amount: number
  total_wins: number
  total_losses: number
  win_percentage: number
  loss_percentage: number
  neutral_percentage: number
  total_tokens_traded: number
  roi: number
  unrealized_roi: number
}
