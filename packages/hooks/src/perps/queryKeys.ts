import { Tier } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { PerpsAvailableTiersQueryArgs } from "./usePerpsAvailableTiersQuery"
import { SearchByTraderWalletProtocolQueryArgs } from "./useSearchByTraderWalletProtocolQuery"
import { TradeActionQueryArgs } from "./useTradeActionsQuery"
import { TradeQueryArgs } from "./useTradeQuery"
import { TraderGeneralStatsQueryArgs } from "./useTraderGeneralStatsQuery"
import { TraderInsightsQueryArgs } from "./useTraderInsightsQuery"
import { TradersQueryArgs } from "./useTradersQuery"
import { TierStatsQueryArgs } from "./useTraderTierStatsQuery"
import { TraderTradesQueryArgs } from "./useTraderTradesQuery"
import { TradesQueryArgs } from "./useTradesQuery"
import { TradeTimeSeriesArgs } from "./useTradeTimeSeries"

export const queryKeys = {
  trade: (args: TradeQueryArgs) => ["trade", args],
  trades: (args: TradesQueryArgs) => ["trades", args],
  tradeActions: (args: TradeActionQueryArgs) => ["tradeActions", args],
  traderInsights: (args: TraderInsightsQueryArgs) => ["traderInsights", args],
  traderActivityFeed: (limit: number, protocol: PerpsProtocolKeys | null) => [
    "traderActivityFeed",
    limit,
    protocol,
  ],
  availableTiers: (args: PerpsAvailableTiersQueryArgs) => ["availableTiers", args],
  traders: (args: TradersQueryArgs) => ["traders", args],
  tierStats: (args: TierStatsQueryArgs) => ["tierStats", args],
  traderTrades: (args: TraderTradesQueryArgs) => ["traderTrades", args],
  traderTimeSeries: (
    traderAddress: string,
    protocol: PerpsProtocolKeys | null,
    tier: Tier,
    max_datapoints: number
  ) => ["traderTimeseries", traderAddress, protocol, tier, max_datapoints],
  traderGeneralStats: (args: TraderGeneralStatsQueryArgs) => ["traderGeneralStats", args],
  tradeTimeseries: (args: TradeTimeSeriesArgs) => ["tradeTimeseries", args],
  searchByTraderWalletProtocol: (args: SearchByTraderWalletProtocolQueryArgs) => [
    "searchByTraderWalletProtocol",
    args,
  ],
}
