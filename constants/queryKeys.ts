import { MarketKeys } from './markets'

import { TradesSortType } from '../app/orders/OrdersTable'
import { AggregationType, Filter, SortDir, StatsKeys, Tier, TradeStatus } from '../types'

export const queryKeys = {
  getAllCurrencies: ['getAllCurrencies'],

  marketTokens: ['marketTokens'],
  recentTrades: (market: MarketKeys) => ['recentTrades', market],
  trade: (id: string) => ['trade', id],
  trades: (
    selectedProtocols: MarketKeys[],
    status: TradeStatus,
    sortBy: TradesSortType,
    sortDir: SortDir,
    limit: number,
    offset: number,
    pairs: string[]
  ) => ['trades', selectedProtocols, status, sortBy, sortDir, limit, offset, pairs],
  traderTrades: (traderAddress: string, market: MarketKeys) => [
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
    hasOpenTrade: boolean | null,
    selectedProtocols: MarketKeys[],
    filters: Filter[]
  ) => ['traders', tier, sortBy, sortDir, offset, limit, hasOpenTrade, selectedProtocols, filters],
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
  traderInsights: (
    protocols: MarketKeys[] | null,
    tier: Tier | null,
    tradersAddressList: string[] | null,
    filters: Filter[]
  ) => ['traderInsights', protocols, tier, tradersAddressList, filters],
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
  traderTimeseries: (traderAddress: string, market: MarketKeys, tier: Tier) => [
    'traderTimeseries',
    traderAddress,
    market,
    tier,
  ],
  tradeTimeseries: (tradeId: string) => ['tradeTimeseries', tradeId],
}
