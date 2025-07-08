export type PortfolioToken = {
  average_buy_amount: number
  cost_basis: number
  buy_transactions: number
  current_value: number
  first_buy_time: number
  held: number
  holding: number
  last_buy_time: number
  last_sell_time: number | null
  last_trade_time: number
  realized: number
  roi: number
  sell_transactions: number
  sold: number
  sold_usd: number
  total: number
  total_invested: number
  total_sold: number
  total_transactions: number
  unrealized: number
  unrealized_roi: number
  decimals: number | null
}

export type PortfolioSummary = {
  average_buy_amount: number
  loss_percentage: number
  neutral_percentage: number
  realized: number
  roi: number
  total: number
  total_invested: number
  total_losses: number
  total_tokens_traded: number
  total_wins: number
  unrealized: number
  unrealized_roi: number
  win_percentage: number
}

export type WalletPortfolio = {
  tokens: Record<string, PortfolioToken>
  summary: PortfolioSummary
}
