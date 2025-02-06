import { Filter } from "@shotgun/constants/filters"
import { SortDir, StatsKeys, Tier } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

export const queryKeys = {
  tradeActions: (id: string, limit: number, offset: number) => ["tradeActions", id, limit, offset],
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
  traderTrades: (traderAddress: string, protocol: ProtocolKeys | null) => [
    "traderTrades",
    traderAddress,
    protocol,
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
