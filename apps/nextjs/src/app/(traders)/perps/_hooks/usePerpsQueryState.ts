import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { SortDir, Tier } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { env } from "~/env"

export const perpsSortArray = ["roi", "pnl", "trade_count", "win_rate"] as const

export type PerpsSortType = (typeof perpsSortArray)[number]

const usePerpsQueryState = () => {
  const enabledProtocols = env.NEXT_PUBLIC_ENABLED_PROTOCOLS.split(",") as ProtocolKeys[]

  return useQueryStates({
    tab: parseAsStringLiteral(["discovery", "favorites"]).withDefault("discovery"),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(enabledProtocols)).withDefault(enabledProtocols),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(50),
    sortBy: parseAsString.withDefault("pnl"), //TODO
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })
}

export default usePerpsQueryState
