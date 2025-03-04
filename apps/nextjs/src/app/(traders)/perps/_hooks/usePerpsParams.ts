import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { sortByArray } from "../_components/PerpsTable"

import { SortDir, Tier } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

const usePerpsParams = () => {
  return useQueryStates({
    tab: parseAsStringLiteral(["discovery", "favorites"]).withDefault("discovery"),
    listIdx: parseAsInteger,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })
}

export default usePerpsParams
