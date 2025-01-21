import { SortDir, StatsKeys, Tier } from "~/app/types"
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

  traderInsights: (protocols: ProtocolKeys[] | null, tier: Tier | null, filters: Filter[]) => [
    "traderInsights",
    protocols,
    tier,
    filters,
  ],
  traderActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    "traderActivityFeed",
    limit,
    protocol,
  ],
  traderTierStats: (traderAddress: string, tier: Tier, protocol: ProtocolKeys | null) => [
    "traderTierStats",
    traderAddress,
    tier,
    protocol,
  ],
  traders: (
    tier: Tier,
    sortBy: StatsKeys | null,
    sortDir: SortDir,
    offset: number,
    limit: number,
    selectedProtocols: ProtocolKeys[],
    filters: Filter[],
    traderAddresses?: string[],
    hasOpenTrade?: boolean
  ) => [
    "traders",
    tier,
    sortBy,
    sortDir,
    offset,
    limit,
    hasOpenTrade,
    selectedProtocols,
    filters,
    traderAddresses,
  ],

  traderTimeSeries: (
    traderAddress: string,
    protocol: ProtocolKeys | null,
    tier: Tier,
    max_datapoints: number
  ) => ["traderTimeseries", traderAddress, protocol, tier, max_datapoints],

  traderGeneralStats: (traderAddress: string, protocol: ProtocolKeys | null) => [
    "traderGeneralStats",
    traderAddress,
    protocol,
  ],
}
