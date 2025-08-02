import { UserTotalFeesTimeSeriesQueryArgs } from "./useAffiliateFeesTimeseriesQuery"
import { ReferralTimeSeriesQueryArgs } from "./useAffiliateRegistrationsTimeseriesQuery"
import { UserTransactionsTimeSeriesQueryArgs } from "./useAffiliateTransactionsTimeseriesQuery"
import { UserTransactionsVolumeTimeSeriesQueryArgs } from "./useAffiliateVolumeTimeseriesQuery"
import { GlobalLeaderboardArgs } from "./useGlobalLeaderboardQuery"
import { UserReferralStatsArgs } from "./useUserLeaderboardQuery"

export const queryKeys = {
  affiliate: () => ["affiliate"],
  referralStats: () => ["referralStats"],
  getClaimable: (type: string) => ["claimable", type],
  referralTimeSeries: (args: ReferralTimeSeriesQueryArgs) => ["referralTimeSeries", args],
  globalLeaderboard: (args: GlobalLeaderboardArgs) => ["globalLeaderboard", args],
  userLeaderboard: (args: UserReferralStatsArgs) => ["userLeaderboard", args],
  userTransactionsTimeSeries: (args: UserTransactionsTimeSeriesQueryArgs) => [
    "userTransactionsTimeSeries",
    args,
  ],
  userTransactionsVolumeTimeSeries: (args: UserTransactionsVolumeTimeSeriesQueryArgs) => [
    "userTransactionsVolumeTimeSeries",
    args,
  ],
  userTotalFeesTimeSeries: (args: UserTotalFeesTimeSeriesQueryArgs) => [
    "userTotalFeesTimeSeries",
    args,
  ],
  affiliateInfo: () => ["affiliateInfo"],
}
