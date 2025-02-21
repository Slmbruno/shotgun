import { FavoritesTraderInsightsQueryArgs } from "./_hooks/useFavoritesTraderInsightsQuery"

import { ProtocolKeys } from "@shotgun/types/protocols"

export const queryKeys = {
  userLists: (wallet_address: string) => ["userLists", wallet_address],
  favoritesLists: (wallet_address: string) => ["favoritesLists", wallet_address],
  favorite: (userAddress: string, ownerAddress: string) => ["favorite", userAddress, ownerAddress],
  favoritesTraderInsights: (args: FavoritesTraderInsightsQueryArgs) => [
    "favoritesTraderInsights",
    args,
  ],
  favoritesActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    "favoritesActivityFeed",
    limit,
    protocol,
  ],
}
