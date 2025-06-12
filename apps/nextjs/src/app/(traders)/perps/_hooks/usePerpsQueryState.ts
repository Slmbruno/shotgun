import { usePathname } from "next/navigation"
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

import { envEnabledProtocols } from "~/constants/protocols"

export const perpsSortArray = ["roi", "pnl", "trade_count", "win_rate"] as const

export type PerpsSortType = (typeof perpsSortArray)[number]

const usePerpsQueryState = () => {
  const pathname = usePathname()

  const isSpot = pathname.includes("spot")

  return useQueryStates({
    tab: parseAsStringLiteral(["discovery", "favorites"]).withDefault("discovery"),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(isSpot ? Tier.WEEK : Tier.ALL_TIME),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(envEnabledProtocols)).withDefault(
      envEnabledProtocols
    ),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(50),
    sortBy: parseAsString.withDefault("pnl"), //TODO
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })
}

export default usePerpsQueryState
