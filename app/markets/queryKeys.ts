import { ProtocolKeys } from "~/constants/protocols"
import { AggregationType } from "~/types"
import { FRByTokensAndProtocolsArgs } from "./hooks/useFundingRateByTokensAndProtocols"
import { GlobalStatsQueryArgs } from "./hooks/useGlobalStatsAggregatedQuery"
import { OIByTokensAndProtocolsArgs } from "./hooks/useOpenInterestByTokensAndProtocols"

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
