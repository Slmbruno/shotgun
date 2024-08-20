import { MarketKeys } from '../../constants/markets'
import { FRArgs } from '../funding-rate/useFRQuery'
import { OIArgs } from '../open-interest/useOIQuery'
import { FRTimeSeriesArgs } from '../funding-rate/useFRTimeSeriesQuery'
import { OITimeSeriesArgs } from '../open-interest/useOITimeSeriesQuery'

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

  // Open Interest
  openInterest: (args: OIArgs) => ['open-interest', args],
  openInterestTimeSeries: (args: OITimeSeriesArgs) => ['open-interest-timeseries', args],

  // Funding Rate
  fundingRate: (args: FRArgs) => ['funding-rate', args],
  fundingRateTimeSeries: (args: FRTimeSeriesArgs) => ['funding-rate-timeseries', args],

  // User
  userAccount: (wallet_address: string) => ['userAccount', wallet_address],
  recentComments: ['recentComments'],
}
