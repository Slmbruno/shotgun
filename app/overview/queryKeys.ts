import { SortDir, Tier } from '../../types'
import { ProtocolKeys } from '../../constants/markets'
import { FRArgs } from '../funding-rate/hooks/useFRQuery'
import { OIArgs } from '../open-interest/hooks/useOIQuery'
import { ReferralsSorting } from '../referral/GlobalReferralsTable'
import { FRRankingArgs } from '../funding-rate/hooks/useFRRankingQuery'
import { OIRankingArgs } from '../open-interest/hooks/useOIRankingQuery'
import { FRTimeSeriesArgs } from '../funding-rate/hooks/useFRTimeSeriesQuery'
import { OITimeSeriesArgs } from '../open-interest/hooks/useOITimeSeriesQueries'
import { OIByTokenAndProtocolsArgs } from '../markets/hooks/useOpenInterestByTokenAndProtocols'
import { FRByTokenAndProtocolsArgs } from '../markets/hooks/useFundingRateByTokenAndProtocols'
import { OIByProtocolAndTokensArgs } from '../markets/hooks/useOpenInterestByProtocolAndTokens'
import { FRByProtocolAndTokensArgs } from '../markets/hooks/useFundingRateByProtocolAndTokens'

export const queryKeys = {
  globalActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    'globalActivityFeed',
    limit,
    protocol,
  ],
  traderActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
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

  oiByTokenAndProtocols: (args: OIByTokenAndProtocolsArgs) => ['oiByTokenAndProtocols', args],
  oiByProtocolAndTokens: (args: OIByProtocolAndTokensArgs) => ['oiByProtocolAndTokens', args],

  frByTokenAndProtocols: (args: FRByTokenAndProtocolsArgs) => ['frByTokenAndProtocols', args],
  frByProtocolAndTokens: (args: FRByProtocolAndTokensArgs) => ['frByProtocolAndTokens', args],

  // User
  userAccount: (wallet_address: string) => ['userAccount', wallet_address],
  recentComments: ['recentComments'],
}
