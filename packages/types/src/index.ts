import * as hl from "@nktkas/hyperliquid"

import { PerpToken } from "./perps"
import { PerpsProtocolKeys } from "./protocols"

export enum TraderType {
  PERPS = "PERPS",
  SPOT = "SPOT",
}

export type ActivityFeed = {
  wallet_address: string
  index_token: PerpToken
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
  protocol: PerpsProtocolKeys
  is_long: boolean
  is_open: boolean
  is_close: boolean
  is_limit_order: boolean
  average_price: number
  realised_pnl: number | null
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
  protocol: PerpsProtocolKeys
  current_offset: number
  total_stats: number
}[]

export enum SortDir {
  ASC = "asc",
  DESC = "desc",
}

export enum Tier {
  WEEK = "7d",
  TWO_WEEKS = "14d",
  MONTH = "30d",
  TWO_MONTHS = "60d",
  ALL_TIME = "ALL_TIME",
}

export enum SpotTier {
  DAY = "1d",
  WEEK = "7d",
  MONTH = "30d",
  ALL_TIME = "ALL_TIME",
}

export const spotTierLabelMap = {
  [SpotTier.DAY]: "1 d",
  [SpotTier.WEEK]: "7 d",
  [SpotTier.MONTH]: "30 d",
  [SpotTier.ALL_TIME]: "All Time",
}

export const tierLabelMap = {
  [Tier.WEEK]: "7 d",
  [Tier.TWO_WEEKS]: "14 d",
  [Tier.MONTH]: "30 d",
  [Tier.TWO_MONTHS]: "60 d",
  [Tier.ALL_TIME]: "All Time",
}

export type AvgTraderStatsKeys = keyof AvgTraderStats

export interface AvgTraderStats {
  protocol: PerpsProtocolKeys | null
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
  protocols: PerpsProtocolKeys[]
  wallet_address: string
  tier: Tier
  pnl: number
  total_gain: number
  total_loss: number
  avg_volume: number
  roi: number | null
  min_roi: number | null
  max_roi: number | null
  trade_count: number
  wins: number
  losses: number
  win_rate: number
  number_followers: number | null
  profit_rate: number | null
  win_loss_ratio: number | null
  pnl_ratio: number | null
  order_pos_ratio: number | null
  profit_factor: number | null
  long_positions: number | null
  short_positions: number | null
  long_short_ratio: number | null
  avg_leverage: number | null
  min_leverage: number | null
  max_leverage: number | null
  avg_duration: number | null
  min_duration: number | null
  max_duration: number | null
  max_drawdown: number | null
  max_drawdown_pnl: number | null
  first_open_trade: number | null
  last_closed_trade: number | null
  has_open_trade: boolean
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

type MarketGlobalTokenStats = {
  aggregate_by: "TOKEN"
  token: PerpToken
  protocols: PerpsProtocolKeys[]
  avg_funding_rate: number
} & GlobalStatsBase

type MarketGlobalProtocolStats = {
  aggregate_by: "PROTOCOL"
  tokens: PerpToken[]
  protocol: PerpsProtocolKeys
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
  protocol: PerpsProtocolKeys
  wallet_address: string
  trader_comparisons: TraderComparisons
}

export const statsKeysLabelMap: Record<TierStatsKeys, string> = {
  tier: "",
  first_open_trade: "First Trade",
  last_closed_trade: "Last Trade",
  pnl: "PnL",
  pnl_ratio: "PnL Ratio",
  total_gain: "Total Gain",
  total_loss: "Total Loss",
  avg_volume: "Avg. Trade",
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
  long_positions: "Long Positions",
  short_positions: "Short Positions",
  long_short_ratio: "L / S Ratio",
}

export enum TradeStatus {
  OPEN = "OPEN",
  CLOSE = "CLOSE",
  LIQUIDATED = "LIQUIDATED",
}

export type AggregationType = "TOKEN" | "PROTOCOL"

export interface Trade {
  wallet_address: string
  average_price: number
  close_block_number: number | null
  close_block_time: number | null
  collateral: number | null
  collateral_token: string
  entry_price: number
  fee: number
  funding: number | null
  id: string
  index_token: PerpToken
  is_long: boolean
  is_win: boolean | null
  leverage: number | null
  liquidation_price: number | null
  open_block_number: number | null
  open_block_time: number | null
  order_count: number
  order_increase_count: number | null
  order_decrease_count: number | null
  protocol: PerpsProtocolKeys
  realised_pnl: number | null
  unrealised_pnl: number | null
  roi: number | null
  unrealised_roi: number | null
  size: number
  uiSize: number
  status: TradeStatus
  hyperliquid_info?: {
    fills: number
    position: hl.AssetPosition["position"] | null
    takeProfit: hl.FrontendOrder | null
    stopLoss: hl.FrontendOrder | null
  }
}

export interface TradeAction {
  average_price: number | null
  block_number: number | null
  block_time: number
  collateral_delta: number | null
  collateral_token: string | null
  fee: number
  funding: number | null
  is_close: boolean
  is_limit_order: boolean | null
  protocol: PerpsProtocolKeys
  is_open: boolean
  leverage: number | null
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

export enum MissionCategory {
  TRADING = "trading",
  COMMUNITY = "community",
  GETTING_STARTED = "getting_started",
}

export const categoryColors: Record<MissionCategory, string> = {
  [MissionCategory.TRADING]: "#E27C4D",
  [MissionCategory.COMMUNITY]: "#F5D773",
  [MissionCategory.GETTING_STARTED]: "#52C4FF",
}

export const categoryDisplayNames: Record<MissionCategory, string> = {
  [MissionCategory.TRADING]: "Trading Category",
  [MissionCategory.COMMUNITY]: "Community Category",
  [MissionCategory.GETTING_STARTED]: "Getting Started",
}

export const missionTypeEmojis: Record<string, string> = {
  ClaimMission: "🎁",
  VolumeMission: "💰",
  InviteMission: "🧑‍🤝‍🧑",
  AlphaUserMission: "🦉",
  FirstTradeMission: "🚀",
  TotalTradesMission: "📈",
  SetStopLossMission: "🛑",
  ImportWalletMission: "💼",
  ReferredUsersMission: "🧑‍🤝‍🧑",
  CreateProfileMission: "📝",
  SetFavoriteTradersMission: "⭐",
  TelegramInteractionMission: "💬",
}

export type Mission = {
  id: string
  type: string
  title: string
  description: string
  goal: number
  completed: boolean
  progress: number
  completed_at: string | null
  category: MissionCategory
}

export type BlacklistType = "token" | "dev" | "keyword"

export type BlacklistItem = {
  value: string
  type: BlacklistType
  createdAt: number
}
