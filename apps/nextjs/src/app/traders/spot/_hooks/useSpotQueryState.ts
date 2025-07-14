import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { SortDir, SpotTier } from "@shotgun/types"
import { useSpotStore } from "@shotgun/zustand"

export const spotSortArray = [
  "pnl",
  "roi",
  "win_rate",
  "total_trades",
  "avg_order",
  "last_action_timestamp",
] as const

export type SpotSortType = (typeof spotSortArray)[number]

const useSpotQueryState = () => {
  const topTradersOnly = useSpotStore((s) => s.topTradersOnly)

  return useQueryStates({
    page: parseAsInteger.withDefault(0),

    // IMP: DO NOT CHANGE WITHOUT CHECKING WITH THE BACKEND
    topTraders: parseAsBoolean.withDefault(topTradersOnly),
    pageSize: parseAsInteger.withDefault(50),
    sortBy: parseAsStringLiteral(spotSortArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    tier: parseAsStringLiteral(Object.values(SpotTier)).withDefault(SpotTier.ALL_TIME),
  })
}

export default useSpotQueryState
