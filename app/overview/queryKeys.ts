export const queryKeys = {
  globalActivityFeed: (limit: number) => ['globalActivityFeed', limit],

  // Favorites
  favoritesList: (wallet_address: string) => ['favoritesList', wallet_address],
}
