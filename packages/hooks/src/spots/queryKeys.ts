import { SpotAddressStatsQueryArgs } from "./useSpotAddressStatsQuery"
import { SpotQueryArgs } from "./useSpotStatsQuery"
import { SpotTokenActionsQueryArgs } from "./useSpotTokenActionsQuery"
import { SpotTradeDetailsQueryArgs } from "./useSpotTradeDetailsQuery"
import { SpotUnrealizedStatsQueryArgs } from "./useSpotUnrealizedStatsQuery"
import { TradeActivityQueryArgs } from "./useTradeActivityQuery"

export const queryKeys = {
  //TODO: check if args as an object invalidates cache
  spots: (args: SpotQueryArgs) => ["spots", { ...args }],
  tradeActivity: (args: TradeActivityQueryArgs) => ["tradeActivity", { ...args }],
  spotAddressStats: (args: SpotAddressStatsQueryArgs) => ["spotAddressStats", { ...args }],
  spotTradeDetails: (args: SpotTradeDetailsQueryArgs) => ["spotTradeDetails", { ...args }],
  spotTokenActions: (args: SpotTokenActionsQueryArgs) => ["spotTokenActions", { ...args }],
  spotUnrealizedStats: (args: SpotUnrealizedStatsQueryArgs) => ["spotUnrealizedStats", { ...args }],
}
