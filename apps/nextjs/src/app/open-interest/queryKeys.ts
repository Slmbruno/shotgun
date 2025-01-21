import { OIArgs } from "./hooks/useOIQuery"
import { OIRankingArgs } from "./hooks/useOIRankingQuery"
import { OITimeSeriesArgs } from "./hooks/useOITimeSeriesQueries"
import { TokenPriceTimeSeriesArgs } from "./hooks/useTokenPriceTimeSeriesQuery"

export const queryKeys = {
  openInterest: (args: OIArgs, favorites: string[]) => ["open-interest", args, favorites],
  openInterestRanking: (args: OIRankingArgs) => ["open-interest-ranking", args],
  openInterestTimeSeries: (args: OITimeSeriesArgs) => ["open-interest-timeseries", args],
  tokenPriceTimeSeries: (args: TokenPriceTimeSeriesArgs) => [args, "tokenPriceTimeSeries"],
}
