import { ChainKeys } from "../chains"

type TradeSettingsBase = {
  anti_mev: boolean | null
  use_bloxroute: boolean | null
  gas_fee: number | null
  prio_fee: number | null
  fixed_amount: number | null
  slippage: number | null
}

export enum CopyBuySellOptionKeys {
  EXACT = "EXACT",
  FIXED = "FIXED",
  PERCENT = "PERCENT",
}

type SpotTradeSettings = TradeSettingsBase & {
  trade_percentage: number | null
  trade_option: CopyBuySellOptionKeys | null
}

type PerpsTradeSettings = TradeSettingsBase & {
  trade_leverage: number | null
}

type SpendingLimitData = {
  spending_limit_settings: {
    spending_limit_value: number
  }
  spending_limit_state: SpendingLimitState
}

type SpendingLimitState =
  | {
      daily_cumulative_amount: number
      last_trade_timestamp: number
      total_cumulative_amount: number
    }
  | undefined

export type SpotSettings = {
  is_active: boolean
  copy_buys: boolean | null
  copy_sells: boolean | null
  buy_settings: SpotTradeSettings
  sell_settings: SpotTradeSettings
  spending_limit_data: SpendingLimitData
}

export type PerpsSettings = {
  is_active: boolean
  copy_longs: boolean | null
  copy_shorts: boolean | null
  spending_limit_value: number
  long_settings: PerpsTradeSettings
  short_settings: PerpsTradeSettings
  spending_limit_data: SpendingLimitData
}

type Wallet = {
  address: string
  chain: ChainKeys
}

export type CopyTrade = {
  copy_trade_name: string
  copy_from_wallet: Wallet
  copy_wallet: Wallet
  spot_settings: SpotSettings | undefined
  perps_settings: PerpsSettings | undefined
}
