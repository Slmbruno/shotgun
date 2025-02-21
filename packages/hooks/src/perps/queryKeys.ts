import { Filter } from "@shotgun/constants/filters"
import { SortDir, StatsKeys, Tier } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { TierStatsQueryArgs } from "./useTierStatsQuery"
import { TradeActionQueryArgs } from "./useTradeActionsQuery"
import { TradeQueryArgs } from "./useTradeQuery"
import { TraderGeneralStatsQueryArgs } from "./useTraderGeneralStatsQuery"
import { TraderInsightsQueryArgs } from "./useTraderInsightsQuery"
import { TraderTradesQueryArgs } from "./useTraderTradesQuery"
import { TradesQueryArgs } from "./useTradesQuery"
import { TradeTimeSeriesArgs } from "./useTradeTimeSeries"

export const queryKeys = {
  trade: (args: TradeQueryArgs) => ["trade", args],
  trades: (args: TradesQueryArgs) => ["trades", args],
  tradeActions: (args: TradeActionQueryArgs) => ["tradeActions", args],
  traderInsights: (args: TraderInsightsQueryArgs) => ["traderInsights", args],
  traderActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    "traderActivityFeed",
    limit,
    protocol,
  ],
  tierStats: (args: TierStatsQueryArgs) => ["tierStats", args],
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
  traderTrades: (args: TraderTradesQueryArgs) => ["traderTrades", args],
  traderTimeSeries: (
    traderAddress: string,
    protocol: ProtocolKeys | null,
    tier: Tier,
    max_datapoints: number
  ) => ["traderTimeseries", traderAddress, protocol, tier, max_datapoints],
  traderGeneralStats: (args: TraderGeneralStatsQueryArgs) => ["traderGeneralStats", args],
  tradeTimeseries: (args: TradeTimeSeriesArgs) => ["tradeTimeseries", args],
}
