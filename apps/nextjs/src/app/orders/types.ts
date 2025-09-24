import { ExecutionSettings } from "@shotgun/types/execution"

export type Trigger = {
  type: string
  value: string
  condition: string
}

export enum OrderType {
  BUY = "BUY",
  SELL = "SELL",
}

export enum OrderStatus {
  PENDING = "PENDING",
  EXECUTED = "EXECUTED",
}

export type LimitOrder = {
  order_id: string
  wallet_address: string
  token_address: string
  amount: string
  action: string
  expire_at: number | null
  triggers: Trigger[]
  order_status: string
  auto_bribe: boolean
  auto_fee: boolean
  max_slippage_decimal: number
  action_settings: ExecutionSettings
  created_timestamp: number
  executed_tx_hash?: string
}
