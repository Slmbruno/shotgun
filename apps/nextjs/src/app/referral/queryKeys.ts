import { ReferralsSorting } from "./components/GlobalReferralsTable"

import { SortDir, Tier } from "@shotgun/types"

export const queryKeys = {
  referralStats: (wallet_address: string) => ["referralStats", wallet_address],
  referralTimeSeries: (wallet_address: string, tier: Tier) => [
    "referralTimeSeries",
    wallet_address,
    tier,
  ],
  globalLeaderboard: (
    sortBy: ReferralsSorting,
    sortDir: SortDir,
    offset: number,
    limit: number
  ) => ["globalLeaderboard", sortBy, sortDir, offset, limit],
  userLeaderboard: (
    user_address: string,
    sortBy: ReferralsSorting,
    sortDir: SortDir,
    offset: number,
    limit: number
  ) => ["userLeaderboard", user_address, sortBy, sortDir, offset, limit],
}
