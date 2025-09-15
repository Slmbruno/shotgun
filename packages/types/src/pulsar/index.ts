import { ChainKeys } from "@shotgun/types/chains"
import { TimeSeriesResponse } from "@shotgun/types/timeSeries"

export type WalletChain = {
  address: string
  chain: ChainKeys
}

interface ExtendedInformation {
  categories: string[]
  description: string
  url_learn_more: string
}

export interface PulsarToken {
  addresses: TokenAddress
  denom: string
  extended_information: ExtendedInformation
  id: string
  image: string
  latest_price: string | null
  name: string
  price_24h_change: string
}

type TokenAddress = Record<ChainKeys, { type: string; value: string }>

export interface WalletToken {
  token: PulsarToken
  balance: string
  usd_value: string
  wallet: WalletChain
}

export interface NFTCollection {
  address: string
  available_traits: string[]
  avatar: string
  average_price: string
  banner: string
  chain: ChainKeys
  description: string
  floor_price: string
  floor_price_usd: string
  id: string
  is_fully_index: boolean
  last_24h_change: string | null
  last_24h_change_percentage: string | null
  low_volume: boolean
  market_cap: string
  market_cap_usd: string
  marketplaces: {
    indexer_id: string
    marketplace_id: string // MarketplaceKeys
    slug_id: string
    url: string
  }[]
  name: string
  number_of_assets: string
  number_of_owners: string
  stats: {
    price_timeseries: TimeSeriesResponse
  }
  token: PulsarToken
  unknown_volume: boolean
  volume: string
  volume_usd: string
}

export interface NFTItem {
  avatar: string
  chain: ChainKeys
  creator_address: string | null
  collection: NFTCollection
  description: string
  id: string
  name: string
  owner_address: string | null
  price: string
  rank: string
  rarity_score: string
  token: PulsarToken
  token_id: string
  traits: Record<string, string>
  traits_hash: string
  video_avatar: string | null
  url: string | null
}

export enum BalanceType {
  LOCKED = "LOCKED",
  REWARD = "REWARD",
  BORROW = "BORROW",
  DEPOSIT = "DEPOSIT",
  WITHDRAWAL = "WITHDRAWAL",

  PENDING_REWARD = "PENDING_REWARD",
  PENDING_REWARD_LOCKED = "PENDING_REWARD_LOCKED",
  DEPOSIT_COLLATERAL = "DEPOSIT_COLLATERAL",
  AIRDROP = "AIRDROP",
  LEVERAGE_POSITION = "LEVERAGE_POSITION",
  OPEN_ORDER = "OPEN_ORDER",
  FILLED_ORDER = "FILLED_ORDER",
}

export enum NFTBalanceType {
  LOCKED_NFT = "LOCKED_NFT",
  BORROW_NFT = "BORROW_NFT",
  DEPOSIT_NFT = "DEPOSIT_NFT",
  PENDING_REWARD_NFT = "PENDING_REWARD_NFT",
  LEVERAGE_POSITION_NFT = "LEVERAGE_POSITION_NFT",
  DEPOSIT_COLLATERAL_NFT = "DEPOSIT_COLLATERAL_NFT",
  PENDING_REWARD_LOCKED_NFT = "PENDING_REWARD_LOCKED_NFT",
}

export enum IntegrationType {
  LIQUIDITY_POOL = "LIQUIDITY_POOL",
  STAKING = "STAKING",
  FARMING = "FARMING",
  BORROW_AND_LENDING = "BORROW_AND_LENDING",
  AIRDROP = "AIRDROP",
  ORDER_BOOK = "ORDER_BOOK",
  PROTOCOL_REWARDS = "PROTOCOL_REWARDS",
  SPOT = "SPOT",
  LEVERAGE_YIELD_FARMING = "LEVERAGE_YIELD_FARMING",
  FUTURES = "FUTURES",
  OPTIONS = "OPTIONS",
  MARGIN = "MARGIN",
}

interface BaseBalance<T extends BalanceType | NFTBalanceType> {
  wallet: string | WalletChain
  usd_value: string
  balance: string
  balance_type: T
  unlock_timestamp: number | null
}

interface Balance extends BaseBalance<BalanceType> {
  token: PulsarToken
}

interface NFTBalance extends BaseBalance<NFTBalanceType> {
  nft_collection: NFTCollection
}

export interface WalletIntegration {
  wallet: WalletChain
  integration: Integration
  balances: Balance[]
  nft_balances: NFTBalance[]
  wallet_stats: WalletStats | null
}

interface Integration {
  recipe_id: string
  integration_id: string
  stats: Stats
  chain: ChainKeys
  name: string
  platform: string
  type: IntegrationType
  address: string
  position_id: string | null
}

enum StakingType {
  STAKING = "STAKING",
  DEPOSIT = "DEPOSIT",
  DELEGATION = "DELEGATION",
  GOVERNANCE = "GOVERNANCE",
  CAMPAIGN = "CAMPAIGN",
  LOTTERY = "LOTTERY",
  CROWDFUND = "CROWDFUND",
  LIQUID_DELEGATION = "LIQUID_DELEGATION",
}

enum OrderType {
  BUY = "BUY",
  SELL = "SELL",
}

interface StakingStats {
  staking_type: StakingType
  validator: {
    name: string | null
    status: string | null
    address: string | null
  }
  lp_token_name: string | null
}

interface Apy {
  value: string
  type: "APY" | "APR"
}

interface Stats {
  apy: Apy | null
  tvl: Tvl
  breakdown: PulsarToken[]
  borrow_stats: { min_collateral_rate: string } | null
  airdrop_stats: { latest_round: string }
  staking_stats: StakingStats | null
  multiplier_stats: MultiplierStats | null
  impermanent_loss_stats: ImpermanentLossStats | null
  risk_score_stats: RiskScoreStats | null
}

interface MultiplierStats {
  total_apy: string
  base_apy: string
  rewards_apr: string
  reward_apr_per_token: TokenApr[]
  sample_count: string
  variance_coefficient: string
  multiplier_deviation: string
}

interface TokenApr {
  token: PulsarToken
  apr: string
}

interface ImpermanentLossStats {
  percentage: string
  value: string
  time_ago: string
}

interface RiskScoreStats {
  leverage_score: string
  impermanent_loss_score: string
  yield_outlook_score: string
  reward_token_score: string
  tvl_score: string
  global_score: string
}

interface Tvl {
  tokens: TvlToken[]
  usd_value: string
}

interface TvlToken {
  token: PulsarToken
  amount: string
  usd_value: string
}

enum AnnualReturnType {
  APY = "APY",
  APR = "APR",
}

enum DebtType {
  FARM = "FARM",
  LOAN = "LOAN",
  MARGIN = "MARGIN",
  MARGIN_SHORT = "MARGIN_SHORT",
  MARGIN_LONG = "MARGIN_LONG",
  LEVERAGE_POSITION = "LEVERAGE_POSITION",
}

enum OptionType {
  LONG_CALL = "LONG_CALL",
  LONG_PUT = "LONG_PUT",
  SHORT_CALL = "SHORT_CALL",
  SHORT_PUT = "SHORT_PUT",
}

interface BorrowStats {
  interest_rate: string
  interest_rate_type: AnnualReturnType
  debt_type: DebtType
  leverage_rate: string
  min_collateral_rate: string | null
}

interface OrderBookStats {
  base_token: PulsarToken
  quote_token: PulsarToken
  order_type: OrderType
  limit_price: string
  order_creation_timestamp: number
}

interface OptionsStats {
  base_asset_name: string
  expiration_timestamp: number
  option_type: OptionType
  strike_price: string
}

interface WalletStats {
  borrow_stats: BorrowStats
  airdrop_stats: { was_in_last_round: boolean }
  order_book_stats: OrderBookStats
  option_stats: OptionsStats
  apy: Apy | null
}

export type PulsarTokenMetadata = {
  name?: string
  symbol: string
  image: string
}

export type PulsarTokenData = {
  raw_balance: string
  balance: string
  decimals: number | null
  metadata: PulsarTokenMetadata | undefined
  price: number | null
}

export type TokenBalances = Record<string, PulsarTokenData>
export type WalletBalances = Record<string, TokenBalances>
