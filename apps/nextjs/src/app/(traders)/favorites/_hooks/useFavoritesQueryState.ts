import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { allProtocols } from "@shotgun/constants/protocols"
import { SortDir, Tier, TraderType } from "@shotgun/types"

// type SortOptions = PerpsSortType | SpotSortType

// const sortOptions: SortOptions[] = perpsSortArray.concat(spotSortArray)

const useFavoritesQueryState = () => {
  return useQueryStates({
    listIdx: parseAsInteger.withDefault(0),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    protocols: parseAsArrayOf(parseAsStringEnum(allProtocols)).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsString.withDefault("pnl"), //TODO
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    traderType: parseAsStringLiteral(Object.values(TraderType)).withDefault(TraderType.PERPS),
  })
}

export default useFavoritesQueryState
