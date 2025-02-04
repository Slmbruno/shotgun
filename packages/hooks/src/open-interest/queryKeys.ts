import { OIArgs } from "./useOIQuery"
import { OIRankingArgs } from "./useOIRankingQuery"
import { OITimeSeriesArgs } from "./useOITimeSeriesQueries"

export const queryKeys = {
  openInterest: (args: OIArgs, favorites: string[]) => ["open-interest", args, favorites],
  openInterestRanking: (args: OIRankingArgs) => ["open-interest-ranking", args],
  openInterestTimeSeries: (args: OITimeSeriesArgs) => ["open-interest-timeseries", args],
}
