import { TradesSortType } from "~/app/orders/components/OrdersTable"
import { GlobalStatsQueryArgs } from "../hooks/queries/useGlobalStatsAggregatedQuery"
import { AggregationType, SortDir, StatsKeys, Tier } from "../types"
import { Filter } from "./filters"
import { ProtocolKeys } from "./protocols"

export const queryKeys = {
  getAllCurrencies: ["getAllCurrencies"],

  marketTokens: ["marketTokens"],
  recentTrades: (protocol: ProtocolKeys) => ["recentTrades", protocol],
  trade: (id: string) => ["trade", id],
  searchTrader: (address: string) => ["searchTrader", address],
  trades: (
    selectedProtocols: ProtocolKeys[],
    isOpen: boolean,
    sortBy: TradesSortType,
    sortDir: SortDir,
    limit: number,
    offset: number,
    tokens: string[]
  ) => ["trades", selectedProtocols, isOpen, sortBy, sortDir, limit, offset, tokens],
  traderTrades: (traderAddress: string, protocol: ProtocolKeys | null) => [
    "traderTrades",
    traderAddress,
    protocol,
  ],
  traders: (
    tier: Tier,
    sortBy: StatsKeys | null,
    sortDir: SortDir,
    offset: number,
    limit: number,
    selectedProtocols: ProtocolKeys[],
    filters: Filter[],
    traderAddresses?: string[],
    hasOpenTrade?: boolean
  ) => [
    "traders",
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
  traderTierStats: (traderAddress: string, tier: Tier, protocol: ProtocolKeys | null) => [
    "traderTierStats",
    traderAddress,
    tier,
    protocol,
  ],
  traderGeneralStats: (traderAddress: string, protocol: ProtocolKeys | null) => [
    "traderGeneralStats",
    traderAddress,
    protocol,
  ],
  traderInsights: (protocols: ProtocolKeys[] | null, tier: Tier | null, filters: Filter[]) => [
    "traderInsights",
    protocols,
    tier,
    filters,
  ],
  favoritesTraderInsights: (
    protocols: ProtocolKeys[] | null,
    tier: Tier | null,
    filters: Filter[],
    listId: string | null
  ) => ["favoritesTraderInsights", protocols, tier, filters, listId],
  avgTraderStatsAggregated: (
    aggregatedBy: AggregationType,
    protocols: ProtocolKeys[],
    tokens: string[]
  ) => ["avgTraderStatsAggregated", aggregatedBy, protocols, tokens],
  globalStatsAggregated: (args: GlobalStatsQueryArgs) => ["globalStatsAggregated", args],
  traderTimeSeries: (
    traderAddress: string,
    protocol: ProtocolKeys | null,
    tier: Tier,
    max_datapoints: number
  ) => ["traderTimeseries", traderAddress, protocol, tier, max_datapoints],
  tradeTimeseries: (tradeId: string) => ["tradeTimeseries", tradeId],
}
