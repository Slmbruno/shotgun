import { FRByTokensAndProtocolsArgs } from "./hooks/useFundingRateByTokensAndProtocols"
import { GlobalStatsQueryArgs } from "./hooks/useGlobalStatsAggregatedQuery"
import { OIByTokensAndProtocolsArgs } from "./hooks/useOpenInterestByTokensAndProtocols"

import { AggregationType } from "@shotgun/types"

import { ProtocolKeys } from "~/constants/protocols"

export const queryKeys = {
  avgTraderStatsAggregated: (
    aggregatedBy: AggregationType,
    protocols: ProtocolKeys[],
    tokens: string[]
  ) => ["avgTraderStatsAggregated", aggregatedBy, protocols, tokens],
  globalStatsAggregated: (args: GlobalStatsQueryArgs) => ["globalStatsAggregated", args],
  oiByTokensAndProtocols: (args: OIByTokensAndProtocolsArgs) => ["oiByTokensAndProtocols", args],
  frByTokensAndProtocols: (args: FRByTokensAndProtocolsArgs) => ["frByTokensAndProtocols", args],
}
