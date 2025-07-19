export type PnLShareData = {
  token?: {
    image: string
    symbol: string
  }
  leverage: number | null
  type?: "buy" | "sell" | "short" | "long"
  pnl: number
  roi: number
  bought: number
  sold: number
}
