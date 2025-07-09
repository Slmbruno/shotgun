import { SortDir, StatsKeys, Tier } from "@shotgun/types"
import { Filter } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

//TODO: cleanup
export const queryKeys = {
  traderInsights: (
    protocols: PerpsProtocolKeys[] | null,
    tier: Tier | null,
    filters: Filter<PerpsFilterKey>[]
  ) => ["traderInsights", protocols, tier, filters],
  traderActivityFeed: (limit: number, protocol: PerpsProtocolKeys | null) => [
    "traderActivityFeed",
    limit,
    protocol,
  ],
  traderTierStats: (traderAddress: string, tier: Tier, protocol: PerpsProtocolKeys | null) => [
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
    selectedProtocols: PerpsProtocolKeys[],
    filters: Filter<PerpsFilterKey>[],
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
    protocol: PerpsProtocolKeys | null,
    tier: Tier,
    max_datapoints: number
  ) => ["traderTimeseries", traderAddress, protocol, tier, max_datapoints],

  traderGeneralStats: (traderAddress: string, protocol: PerpsProtocolKeys | null) => [
    "traderGeneralStats",
    traderAddress,
    protocol,
  ],
}
