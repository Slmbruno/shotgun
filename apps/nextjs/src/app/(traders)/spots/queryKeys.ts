import { SpotAddressStatsQueryArgs } from "./_hooks/useSpotAddressStatsQuery"
import { SpotQueryArgs } from "./_hooks/useSpotStatsQuery"
import { SpotTokenActionsQueryArgs } from "./_hooks/useSpotTokenActionsQuery"

export const queryKeys = {
  //TODO:check if args as an object invalidates cache
  spots: (args: SpotQueryArgs) => ["spots", { ...args }],
  spotAddressStats: (args: SpotAddressStatsQueryArgs) => ["spotAddressStats", { ...args }],
  spotTokenActions: (args: SpotTokenActionsQueryArgs) => ["spotTokenActions", { ...args }],
}
