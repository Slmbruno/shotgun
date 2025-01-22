import { Tier } from "@shotgun/types"

import { Filter } from "~/constants/filters"
import { ProtocolKeys } from "~/constants/protocols"

export const queryKeys = {
  userLists: (wallet_address: string) => ["userLists", wallet_address],
  favoritesLists: (wallet_address: string) => ["favoritesLists", wallet_address],
  favorite: (userAddress: string, ownerAddress: string) => ["favorite", userAddress, ownerAddress],
  favoritesTraderInsights: (
    protocols: ProtocolKeys[] | null,
    tier: Tier | null,
    filters: Filter[],
    listId: string | null
  ) => ["favoritesTraderInsights", protocols, tier, filters, listId],
  favoritesActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    "favoritesActivityFeed",
    limit,
    protocol,
  ],
}
