import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { SortDir, Tier } from "@shotgun/types"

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
  return useQueryStates({
    tab: parseAsStringLiteral(["discovery", "favorites"]).withDefault("discovery"),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    tier: parseAsStringLiteral([Tier.WEEK, Tier.MONTH]).withDefault(Tier.WEEK),
    sortBy: parseAsStringLiteral(spotSortArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })
}

export default useSpotQueryState
