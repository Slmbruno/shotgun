import { AggregationType } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { FRByTokensAndProtocolsArgs } from "./useFundingRateByTokensAndProtocols"
import { GlobalStatsQueryArgs } from "./useGlobalStatsAggregatedQuery"
import { OIByTokensAndProtocolsArgs } from "./useOpenInterestByTokensAndProtocols"

export const queryKeys = {
  avgTraderStatsAggregated: (
    aggregatedBy: AggregationType,
    protocols: PerpsProtocolKeys[],
    tokens: string[]
  ) => ["avgTraderStatsAggregated", aggregatedBy, protocols, tokens],
  globalStatsAggregated: (args: GlobalStatsQueryArgs) => ["globalStatsAggregated", args],
  oiByTokensAndProtocols: (args: OIByTokensAndProtocolsArgs) => ["oiByTokensAndProtocols", args],
  frByTokensAndProtocols: (args: FRByTokensAndProtocolsArgs) => ["frByTokensAndProtocols", args],
}
