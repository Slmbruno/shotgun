export type BlockchainRes = {
  id: number
  jsonrpc: string
  result: {
    context: {
      slot: number
      apiVersion: string
    }
    value: [
      {
        slot: number
        confirmations: number
        status: {
          Ok: null | string
        }
        err: null | string
        confirmationStatus: "confirmed" | "finalized" | "processed"
      },
    ]
  }
}

export enum OrderType {
  BUY = "buy",
  SELL = "sell",
}

export enum LimitOrderType {
  BUY = "BUY",
  SELL = "SELL",
}

export enum OrderStatus {
  PENDING = "PENDING",
  EXECUTED = "EXECUTED",
}

export type TokenMetadata = {
  address: string
  decimals: number | null
  chain: string
  name: string
  denom: string
  image: string
}

type TokenPriceData = {
  price: number
  market_cap: number | null
  price_change_24h: number
  price_change_7d: number
  price_change_30d: number
}

export type ExecutionToken = {
  metadata: TokenMetadata
  price_data: TokenPriceData
  socials: null
}

type FeeSettings = {
  auto_fee: boolean
  fee: number | null
  max_fee: number | null
}

export type ExecutionSettings = {
  use_jito: boolean
  bribe: FeeSettings
  prio_fee: FeeSettings
}

export type TradingPresetSettings = {
  antiMEV: boolean
  slippage: string
  prioFee: string
  bribe: string
  autoFee: boolean
  maxFee: string
}

export type SwapArgs = {
  wallet_address: string
  from_token: string
  to_token: string
  amountWithDecimals: bigint
  useWSolBalance: boolean | null
  preset: TradingPresetSettings
}

export enum TriggerType {
  PRICE = "price",
}

export enum TriggerCondition {
  GTE = "GTE",
  LTE = "LTE",
}

export type Trigger = {
  type: TriggerType
  value: string
  condition: TriggerCondition
}

export type LimitOrder = {
  order_id: string
  wallet_address: string
  token_address: string
  amount: string
  action: LimitOrderType
  expire_at: number | null
  triggers: Trigger[]
  order_status: OrderStatus
  auto_bribe: boolean
  auto_fee: boolean
  max_slippage_decimal: number
  action_settings: ExecutionSettings
  created_timestamp: number
  executed_tx_hash?: string
}
