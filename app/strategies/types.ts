export type Vault = {
  name: string
  pnl: number
  copiers: number
  tvl: number
  win_rate: number
  runtime: number
  roi: number
  address: string
}

export type StrategyWallet = {
  address: string
  name?: string
  pnl: number
  unrealized_pnl: number
  balance: number
  invested: number
  win_rate: number
  orders: number
  pnl_change: number
}
