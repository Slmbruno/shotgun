import { FRByTokensAndProtocolsArgs } from "./hooks/useFundingRateByTokensAndProtocols"
import { GlobalStatsQueryArgs } from "./hooks/useGlobalStatsAggregatedQuery"
import { OIByTokensAndProtocolsArgs } from "./hooks/useOpenInterestByTokensAndProtocols"

import { ProtocolKeys } from "~/constants/protocols"
import { AggregationType } from "~/types"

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
