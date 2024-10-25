import { FRArgs } from "./hooks/useFRQuery"
import { FRRankingArgs } from "./hooks/useFRRankingQuery"
import { FRTimeSeriesByProtocolArgs } from "./hooks/useFRTimeSeriesByProtocolQuery"
import { FRTimeSeriesByTokenArgs } from "./hooks/useFRTimeSeriesByTokenQuery"

export const queryKeys = {
  fundingRate: (args: FRArgs, favorites: string[]) => ["funding-rate", args, favorites],
  fundingRateRanking: (args: FRRankingArgs) => ["funding-rate-ranking", args],
  fundingRateTimeSeriesByProtocol: (args: FRTimeSeriesByProtocolArgs) => [
    "funding-rate-timeseries-by-protocol",
    args,
  ],
  fundingRateTimeSeriesByToken: (args: FRTimeSeriesByTokenArgs) => [
    "funding-rate-timeseries-by-token",
    args,
  ],
}
