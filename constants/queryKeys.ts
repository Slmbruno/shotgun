import { MarketKeys } from './markets'

import { TradesSortType } from '../app/orders/OrdersTable'
import { AggregationType, SortDir, StatsKeys, Tier } from '../types'
import { Filter } from './filters'

export const queryKeys = {
  getAllCurrencies: ['getAllCurrencies'],

  marketTokens: ['marketTokens'],
  recentTrades: (market: MarketKeys) => ['recentTrades', market],
  trade: (id: string) => ['trade', id],
  searchTrader: (address: string) => ['searchTrader', address],
  trades: (
    selectedProtocols: MarketKeys[],
    isOpen: boolean,
    sortBy: TradesSortType,
    sortDir: SortDir,
    limit: number,
    offset: number,
    pairs: string[]
  ) => ['trades', selectedProtocols, isOpen, sortBy, sortDir, limit, offset, pairs],
  traderTrades: (traderAddress: string, market: MarketKeys | null) => [
    'traderTrades',
    traderAddress,
    market,
  ],
  traders: (
    tier: Tier,
    sortBy: StatsKeys | null,
    sortDir: SortDir,
    offset: number,
    limit: number,
    selectedProtocols: MarketKeys[],
    filters: Filter[],
    traderAddresses?: string[],
    hasOpenTrade?: boolean
  ) => [
    'traders',
    tier,
    sortBy,
    sortDir,
    offset,
    limit,
    hasOpenTrade,
    selectedProtocols,
    filters,
    traderAddresses,
  ],
  traderTierStats: (traderAddress: string, tier: Tier, market: MarketKeys | null) => [
    'traderTierStats',
    traderAddress,
    tier,
    market,
  ],
  traderGeneralStats: (traderAddress: string, protocol: MarketKeys | null) => [
    'traderGeneralStats',
    traderAddress,
    protocol,
  ],
  traderInsights: (protocols: MarketKeys[] | null, tier: Tier | null, filters: Filter[]) => [
    'traderInsights',
    protocols,
    tier,
    filters,
  ],
  favoritesTraderInsights: (
    protocols: MarketKeys[] | null,
    tier: Tier | null,
    filters: Filter[],
    listId: string | null
  ) => ['favoritesTraderInsights', protocols, tier, filters, listId],
  avgTraderStatsAggregated: (
    aggregatedBy: AggregationType,
    protocols: MarketKeys[],
    pairs: string[]
  ) => ['avgTraderStatsAggregated', aggregatedBy, protocols, pairs],
  globalStatsAggregated: (
    aggregatedBy: AggregationType,
    protocols: MarketKeys[],
    pairs: string[]
  ) => ['globalStatsAggregated', aggregatedBy, protocols, pairs],
  traderTimeSeries: (traderAddress: string, protocol: MarketKeys | null, tier: Tier) => [
    'traderTimeseries',
    traderAddress,
    protocol,
    tier,
  ],
  tradeTimeseries: (tradeId: string) => ['tradeTimeseries', tradeId],
}
