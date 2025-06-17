import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { SortDir, Tier, TraderType } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { envEnabledProtocols } from "~/constants/protocols"

// type SortOptions = PerpsSortType | SpotSortType

// const sortOptions: SortOptions[] = perpsSortArray.concat(spotSortArray)

const useFavoritesQueryState = () => {
  return useQueryStates({
    listIdx: parseAsInteger.withDefault(0),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    protocols: parseAsArrayOf(parseAsStringEnum(envEnabledProtocols)).withDefault([
      PerpsProtocolKeys.HYPERLIQUID,
    ]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsString.withDefault("pnl"), //TODO
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    traderType: parseAsStringLiteral(Object.values(TraderType)).withDefault(TraderType.PERPS),
  })
}

export default useFavoritesQueryState
