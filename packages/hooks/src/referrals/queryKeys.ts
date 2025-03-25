import { GlobalLeaderboardArgs } from "./useGlobalLeaderboardQuery"
import { UserReferralStatsArgs } from "./useUserLeaderboardQuery"
import { ReferralTimeSeriesQueryArgs } from "./useUserRegistersTimeSeriesQuery"
import { UserTotalFeesTimeSeriesQueryArgs } from "./useUserTotalFeesTimeSeriesQuery"
import { UserTotalVolumeTimeSeriesQueryArgs } from "./useUserTotalVolumeTimeSeriesQuery"
import { UserTransactionsTimeSeriesQueryArgs } from "./useUserTransactionsTimeSeriesQuery"

export const queryKeys = {
  affiliate: () => ["affiliate"],
  referralStats: () => ["referralStats"],
  referralTimeSeries: (args: ReferralTimeSeriesQueryArgs) => ["referralTimeSeries", args],
  globalLeaderboard: (args: GlobalLeaderboardArgs) => ["globalLeaderboard", args],
  userLeaderboard: (args: UserReferralStatsArgs) => ["userLeaderboard", args],
  userTransactionsTimeSeries: (args: UserTransactionsTimeSeriesQueryArgs) => [
    "userTransactionsTimeSeries",
    args,
  ],
  userTotalVolumeTimeSeries: (args: UserTotalVolumeTimeSeriesQueryArgs) => [
    "userTotalVolumeTimeSeries",
    args,
  ],
  userTotalFeesTimeSeries: (args: UserTotalFeesTimeSeriesQueryArgs) => [
    "userTotalFeesTimeSeries",
    args,
  ],
  affiliateInfo: () => ["affiliateInfo"],
}
