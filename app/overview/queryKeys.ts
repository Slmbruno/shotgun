import { SortDir, Tier } from '../../types'
import { FRArgs } from '../funding-rate/useFRQuery'
import { OIArgs } from '../open-interest/useOIQuery'
import { MarketKeys } from '../../constants/markets'
import { FRRankingArgs } from '../funding-rate/useFRRankingQuery'
import { OIRankingArgs } from '../open-interest/useOIRRankingQuery'
import { ReferralsSorting } from '../referral/GlobalReferralsTable'
import { FRTimeSeriesArgs } from '../funding-rate/useFRTimeSeriesQuery'
import { OITimeSeriesArgs } from '../open-interest/useOITimeSeriesQueries'

export const queryKeys = {
  globalActivityFeed: (limit: number, protocol: MarketKeys | null) => [
    'globalActivityFeed',
    limit,
    protocol,
  ],
  traderActivityFeed: (limit: number, protocol: MarketKeys | null) => [
    'traderActivityFeed',
    limit,
    protocol,
  ],

  // Favorites
  favoritesList: (wallet_address: string) => ['favoritesList', wallet_address],

  // Referrals
  referralStats: (wallet_address: string) => ['referralStats', wallet_address],
  referralTimeSeries: (wallet_address: string, tier: Tier) => [
    'referralTimeSeries',
    wallet_address,
    tier,
  ],
  globalLeaderboard: (
    sortBy: ReferralsSorting,
    sortDir: SortDir,
    offset: number,
    limit: number
  ) => ['globalLeaderboard', sortBy, sortDir, offset, limit],
  userLeaderboard: (
    user_address: string,
    sortBy: ReferralsSorting,
    sortDir: SortDir,
    offset: number,
    limit: number
  ) => ['userLeaderboard', user_address, sortBy, sortDir, offset, limit],

  // Open Interest
  openInterest: (args: OIArgs) => ['open-interest', args],
  openInterestRanking: (args: OIRankingArgs) => ['open-interest-ranking', args],
  openInterestTimeSeries: (args: OITimeSeriesArgs) => ['open-interest-timeseries', args],

  // Funding Rate
  fundingRate: (args: FRArgs) => ['funding-rate', args],
  fundingRateRanking: (args: FRRankingArgs) => ['funding-rate-ranking', args],
  fundingRateTimeSeries: (args: FRTimeSeriesArgs) => ['funding-rate-timeseries', args],

  // User
  userAccount: (wallet_address: string) => ['userAccount', wallet_address],
  recentComments: ['recentComments'],
}
