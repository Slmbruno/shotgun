import { Filter } from "~/constants/filters"
import { ProtocolKeys } from "~/constants/protocols"
import { SortDir, StatsKeys, Tier } from "~/types"

export const queryKeys = {
  spots: (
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
    "spots",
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
  spotAddressStats: (address: string) => ["spotAddressStats", address],
  spotTokenActions: (address: string) => ["spotTokenActions", address],
}
