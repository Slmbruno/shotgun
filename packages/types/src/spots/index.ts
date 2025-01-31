import { ChainKeys } from "../../../constants/src/chains" //TODO check path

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
  name: string
  token: {
    chain: ChainKeys
    token_address: string
    denom: string
    image: string
  }
  pnl: number
  buy_avg: number
  sell_avg: number
  number_buys: number
  number_sells: number
}
