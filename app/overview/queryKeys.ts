import { MarketKeys } from '../../constants/markets'

export const queryKeys = {
  globalActivityFeed: (limit: number, protocol: MarketKeys | null) => [
    'globalActivityFeed',
    limit,
    protocol,
  ],

  // Favorites
  favoritesList: (wallet_address: string) => ['favoritesList', wallet_address],

  // User
  userAccount: (wallet_address: string) => ['userAccount', wallet_address],
  recentComments: ['recentComments'],
}
