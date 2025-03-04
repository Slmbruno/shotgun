import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { sortByArray } from "../../perps/_components/PerpsTable"

import { SortDir, Tier, TraderType } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

const useFavoritesQueryState = () => {
  return useQueryStates({
    listIdx: parseAsInteger.withDefault(0),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    traderType: parseAsStringLiteral(Object.values(TraderType)).withDefault(TraderType.PERPS),
  })
}

export default useFavoritesQueryState
