import { SpotAddressStatsQueryArgs } from "./useSpotAddressStatsQuery"
import { SpotAvailableTiersQueryArgs } from "./useSpotAvailableTiersQuery"
import { SpotQueryArgs } from "./useSpotsQuery"
import { SpotTokenActionsQueryArgs } from "./useSpotTokenActionsQuery"
import { SpotTradeDetailsQueryArgs } from "./useSpotTradeDetailsQuery"
import { SpotUnrealizedStatsQueryArgs } from "./useSpotUnrealizedStatsQuery"
import { TradeActivityQueryArgs } from "./useTradeActivityQuery"

export const queryKeys = {
  //TODO: check if args as an object invalidates cache
  spot: (args: SpotQueryArgs) => ["spot", { ...args }],
  tradeActivity: (args: TradeActivityQueryArgs) => ["tradeActivity", { ...args }],
  spotAddressStats: (args: SpotAddressStatsQueryArgs) => ["spotAddressStats", { ...args }],
  spotAvailableTiers: (args: SpotAvailableTiersQueryArgs) => ["spotAvailableTiers", { ...args }],
  spotTradeDetails: (args: SpotTradeDetailsQueryArgs) => ["spotTradeDetails", { ...args }],
  spotTokenActions: (args: SpotTokenActionsQueryArgs) => ["spotTokenActions", { ...args }],
  spotUnrealizedStats: (args: SpotUnrealizedStatsQueryArgs) => ["spotUnrealizedStats", { ...args }],
}
