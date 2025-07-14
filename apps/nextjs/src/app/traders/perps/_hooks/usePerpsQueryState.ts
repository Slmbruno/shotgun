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
import { usePerpsStore } from "@shotgun/zustand"

import { envEnabledProtocols } from "~/constants/protocols"

export const perpsSortArray = ["roi", "pnl", "trade_count", "win_rate"] as const

export type PerpsSortType = (typeof perpsSortArray)[number]

const usePerpsQueryState = () => {
  const tier = usePerpsStore((s) => s.tier)
  const protocols = usePerpsStore((s) => s.protocols)
  const openOrders = usePerpsStore((s) => s.openOrders)

  return useQueryStates({
    // IMP: DO NOT CHANGE WITHOUT CHECKING WITH THE BACKEND
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(tier),
    openOrders: parseAsBoolean.withDefault(openOrders),
    protocols: parseAsArrayOf(parseAsStringEnum(envEnabledProtocols)).withDefault(protocols),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(50),
    sortBy: parseAsString.withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })
}

export default usePerpsQueryState
