import { FRArgs } from "./useFRQuery"
import { FRRankingArgs } from "./useFRRankingQuery"
import { FRTimeSeriesByProtocolArgs } from "./useFRTimeSeriesByProtocolQuery"
import { FRTimeSeriesByTokenArgs } from "./useFRTimeSeriesByTokenQuery"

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
