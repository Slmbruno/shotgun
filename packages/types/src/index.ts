import { ChainKeys } from "./chains"
import { ProtocolKeys } from "./protocols"

export type ActivityFeed = {
  wallet_address: string
  index_token: MarketToken
  collateral_token: string
  tx_hash: string
  size_delta: number
  collateral_delta: number
  price: number
  funding: number | null
  fee: number
  leverage: number
  type: "INCREASE" | "DECREASE" | "LIQUIDATE" | "MODIFY_COLLATERAL"
  block_number: number
  block_time: number
  protocol: ProtocolKeys
  is_long: boolean
  is_open: boolean
  is_close: boolean
  is_limit_order: boolean
  average_price: number
  realised_pnl: number | null
}

export type ReferralStats = {
  wallet_address: string
  total_users: number
  total_orders: number
  total_volume: number
  total_points: number
}

export enum ExchangeType {
  BOTH = "BOTH",
  DEX = "DEX",
  CEX = "CEX",
}

export const exchangeTypeLabelMap = {
  [ExchangeType.BOTH]: "All",
  [ExchangeType.DEX]: "DEXes",
  [ExchangeType.CEX]: "CEXes",
}

export type Pagination = {
  protocol: ProtocolKeys
  current_offset: number
  total_stats: number
}[]

export enum SortDir {
  ASC = "asc",
  DESC = "desc",
}

export enum FilterType {
  GREATER_THAN = "GT",
  GREATER_THAN_EQUALS = "GTE",
  LOWER_THAN = "LT",
  LOWER_THAN_EQUALS = "LTE",
}

export const filterTypeLabelMap = {
  [FilterType.GREATER_THAN]: ">",
  [FilterType.GREATER_THAN_EQUALS]: "≥",
  [FilterType.LOWER_THAN]: "<",
  [FilterType.LOWER_THAN_EQUALS]: "≤",
}

export type TraderStatsFilter = {
  filter: FilterKey
  type: FilterType
  value: number
}

export enum Tier {
  WEEK = "7d",
  TWO_WEEKS = "14d",
  MONTH = "30d",
  TWO_MONTHS = "60d",
  ALL_TIME = "ALL_TIME",
}

export const tierLabelMap = {
  [Tier.WEEK]: "7 d",
  [Tier.TWO_WEEKS]: "14 d",
  [Tier.MONTH]: "30 d",
  [Tier.TWO_MONTHS]: "60 d",
  [Tier.ALL_TIME]: "All Time",
}

export interface MarketToken {
  denom: string
  id: string
  image: string | null
  name: string
  price: number | null
  price_24h_change: number
}

export type AvgTraderStatsKeys = keyof AvgTraderStats

export interface AvgTraderStats {
  protocol: ProtocolKeys | null
  token: string
  is_long: boolean
  avg_pnl: number
  avg_total_gain: number
  avg_total_loss: number
  avg_volume: number
  avg_roi: number
  avg_min_roi: number
  avg_max_roi: number
  avg_trade_count: number
  avg_wins: number
  avg_losses: number
  avg_win_rate: number
  avg_profit_rate: number
  avg_win_loss_ratio: number
  avg_order_pos_ratio: number
  avg_pnl_ratio: number
  avg_profit_factor: number
  avg_leverage: number
  avg_min_leverage: number
  avg_max_leverage: number
  avg_duration: number
  avg_min_duration: number
  avg_max_duration: number
  avg_max_drawdown: number
  avg_max_drawdown_pnl: number
}

export type TraderStats = {
  protocol: ProtocolKeys
  protocols: ProtocolKeys[]
  wallet_address: string
  tier: Tier
  pnl: number
  total_gain: number
  total_loss: number
  avg_volume: number
  roi: number
  min_roi: number
  max_roi: number
  trade_count: number
  wins: number
  losses: number
  win_rate: number
  number_followers: number
  profit_rate: number
  win_loss_ratio: number
  pnl_ratio: number
  order_pos_ratio: number
  profit_factor: number
  avg_leverage: number
  min_leverage: number
  max_leverage: number
  avg_duration: number
  min_duration: number
  max_duration: number
  max_drawdown: number
  max_drawdown_pnl: number
  first_open_trade: number
  last_closed_trade: number
  has_open_trade: boolean
}

export enum FilterKey {
  // trader & tier specific
  PNL = "pnl",
  TOTAL_GAIN = "total_gain",
  TOTAL_LOSS = "total_loss",
  AVG_VOLUME = "avg_volume",
  ROI = "roi",
  MIN_ROI = "min_roi",
  MAX_ROI = "max_roi",
  TRADE_COUNT = "trade_count",
  WINS = "wins",
  LOSSES = "losses",
  WIN_RATE = "win_rate",
  PROFIT_RATE = "profit_rate",
  WIN_LOSS_RATIO = "win_loss_ratio",
  ORDER_POS_RATIO = "order_pos_ratio",
  PNL_RATIO = "pnl_ratio",
  PROFIT_FACTOR = "profit_factor",
  AVG_LEVERAGE = "avg_leverage",
  MIN_LEVERAGE = "min_leverage",
  MAX_LEVERAGE = "max_leverage",
  AVG_DURATION = "avg_duration",
  MIN_DURATION = "min_duration",
  MAX_DURATION = "max_duration",
  MAX_DRAWDOWN = "max_drawdown",
  MAX_DRAWDOWN_PNL = "max_drawdown_pnl",

  // trader specific
  FIRST_OPEN_TRADE = "first_open_trade",
  LAST_CLOSED_TRADE = "last_closed_trade",
}

type GlobalStatsBase = {
  aggregate_by: AggregationType
  long_total_count: number
  long_total_volume: number
  long_total_colateral: number
  short_total_count: number
  short_total_volume: number
  short_total_colateral: number
}

export type Token = {
  denom: string
  image: string
  chain: ChainKeys
  token_address: string
}

type MarketGlobalTokenStats = {
  aggregate_by: "TOKEN"
  token: Token
  protocols: ProtocolKeys[]
  avg_funding_rate: number
} & GlobalStatsBase

type MarketGlobalProtocolStats = {
  aggregate_by: "PROTOCOL"
  tokens: Token[]
  protocol: ProtocolKeys
} & GlobalStatsBase

export type MarketGlobalStats = MarketGlobalProtocolStats | MarketGlobalTokenStats

export type TierStats = Omit<
  TraderStats,
  "protocol" | "wallet_address" | "has_open_trade" | "protocols"
>

export type StatsKeys = keyof TraderStats
export type TierStatsKeys = keyof TierStats

export type TraderTableStats = Record<StatsKeys, Record<Tier, string | number | null>>

interface TraderComparisons {
  avg_leverage: number
  avg_volume: number
  pnl: number
  profit_rate: number
  roi: number
  total_traders: number
  trade_count: number
  win_rate: number
}

export interface TraderGeneralStats {
  protocol: ProtocolKeys
  wallet_address: string
  trader_comparisons: TraderComparisons
}

export const statsKeysLabelMap: Record<TierStatsKeys, string> = {
  tier: "",
  first_open_trade: "Runtime",
  last_closed_trade: "Last Trade",
  pnl: "PnL",
  pnl_ratio: "PnL Ratio",
  total_gain: "Total Gain",
  total_loss: "Total Loss",
  avg_volume: "Avg. Vol",
  roi: "ROI",
  min_roi: "Min ROI",
  max_roi: "Max ROI",
  trade_count: "Trades",
  wins: "Wins",
  losses: "Losses",
  win_rate: "Win Rate",
  win_loss_ratio: "W / L Ratio",
  avg_duration: "Avg. Duration",
  min_duration: "Min Duration",
  max_duration: "Max Duration",
  max_drawdown: "MDD",
  max_drawdown_pnl: "MDD PnL",
  profit_factor: "Profit Factor",
  profit_rate: "Profit Rate",
  order_pos_ratio: "Order / Pos Ratio",
  avg_leverage: "Avg. Lev",
  min_leverage: "Min. Lev",
  max_leverage: "Max. Lev",
  number_followers: "",
}

export enum TradeStatus {
  OPEN = "OPEN",
  CLOSE = "CLOSE",
  LIQUIDATED = "LIQUIDATED",
}

export type AggregationType = "TOKEN" | "PROTOCOL"

export interface Trade {
  average_price: number
  close_block_number: number
  close_block_time: number
  collateral: number
  collateral_token: string
  duration_in_second: number
  fee: number
  funding: number
  id: string
  index_token: MarketToken
  is_long: boolean
  is_win: boolean
  leverage: number
  liquidation_price: number
  open_block_number: number
  open_block_time: number
  order_count: number
  order_increase_count: number
  order_decrease_count: number
  protocol: ProtocolKeys
  realised_pnl: number
  unrealised_pnl: number
  roi: number
  size: number
  status: TradeStatus
  wallet_address: string
}

export interface TradeAction {
  average_price: number
  block_number: number
  block_time: number
  collateral_delta: number
  collateral_token: string
  fee: number
  funding: number
  is_close: boolean
  is_limit_order: boolean
  protocol: ProtocolKeys
  is_open: boolean
  leverage: number
  price: number
  size_delta: number
  tx_hash: string
  type: "INCREASE" | "DECREASE" | "LIQUIDATE" | "MODIFY_COLLATERAL"
  wallet_address: string
}

export interface TraderInsights {
  open_trades: Trade[]
  global_stats: MarketGlobalStats[]
  avg_stats: AvgTraderStats[]
  activity_feed: ActivityFeed[]
}
