import { ProtocolKeys } from "../../constants/protocols"
import { SortDir, Tier } from "../../types"
import { FRArgs } from "../funding-rate/hooks/useFRQuery"
import { FRRankingArgs } from "../funding-rate/hooks/useFRRankingQuery"
import { FRTimeSeriesByProtocolArgs } from "../funding-rate/hooks/useFRTimeSeriesByProtocolQuery"
import { FRTimeSeriesByTokenArgs } from "../funding-rate/hooks/useFRTimeSeriesByTokenQuery"
import { FRByTokensAndProtocolsArgs } from "../markets/hooks/useFundingRateByTokensAndProtocols"
import { OIByTokensAndProtocolsArgs } from "../markets/hooks/useOpenInterestByTokensAndProtocols"
import { OIArgs } from "../open-interest/hooks/useOIQuery"
import { OIRankingArgs } from "../open-interest/hooks/useOIRankingQuery"
import { OITimeSeriesArgs } from "../open-interest/hooks/useOITimeSeriesQueries"
import { TokenPriceTimeSeriesArgs } from "../open-interest/hooks/useTokenPriceTimeSeriesQuery"
import { ReferralsSorting } from "../referral/components/GlobalReferralsTable"

//TODO: order
export const queryKeys = {
  tokenPriceTimeSeries: (args: TokenPriceTimeSeriesArgs) => [args, "tokenPriceTimeSeries"],

  globalActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    "globalActivityFeed",
    limit,
    protocol,
  ],
  traderActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    "traderActivityFeed",
    limit,
    protocol,
  ],

  // Favorites
  favoritesList: (wallet_address: string) => ["favoritesList", wallet_address],

  // Referrals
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

  // Open Interest
  openInterest: (args: OIArgs, favorites: string[]) => ["open-interest", args, favorites],
  openInterestRanking: (args: OIRankingArgs) => ["open-interest-ranking", args],
  openInterestTimeSeries: (args: OITimeSeriesArgs) => ["open-interest-timeseries", args],

  // Funding Rate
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

  oiByTokensAndProtocols: (args: OIByTokensAndProtocolsArgs) => ["oiByTokensAndProtocols", args],

  frByTokensAndProtocols: (args: FRByTokensAndProtocolsArgs) => ["frByTokensAndProtocols", args],

  // User
  userAccount: (wallet_address?: string) => ["userAccount", wallet_address],
  recentComments: ["recentComments"],
}
