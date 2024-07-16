export const queryKeys = {
  globalActivityFeed: (limit: number) => ['globalActivityFeed', limit],

  // Favorites
  favoritesList: (wallet_address: string) => ['favoritesList', wallet_address],

  userAccount: (wallet_address: string) => ['userAccount', wallet_address],
}
