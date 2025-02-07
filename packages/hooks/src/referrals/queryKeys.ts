import { GlobalLeaderboardArgs } from "./useGlobalLeaderboardQuery"
import { ReferralTimeSeriesQueryArgs } from "./useReferralTimeSeriesQuery"
import { UserReferralStatsArgs } from "./useUserLeaderboardQuery"

export const queryKeys = {
  referralStats: (wallet_address: string) => ["referralStats", wallet_address],
  referralTimeSeries: (args: ReferralTimeSeriesQueryArgs) => ["referralTimeSeries", args],
  globalLeaderboard: (args: GlobalLeaderboardArgs) => ["globalLeaderboard", args],
  userLeaderboard: (args: UserReferralStatsArgs) => ["userLeaderboard", args],
}
