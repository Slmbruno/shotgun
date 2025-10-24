import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { SortDir, SpotTier } from "@shotgun/types"
import { SpotSortKey } from "@shotgun/types/spot"
import { useSpotStore } from "@shotgun/zustand"

const useSpotQueryState = () => {
  const topTraders = useSpotStore((s) => s.topTraders)
  const kolTraders = useSpotStore((s) => s.kolTraders)

  return useQueryStates({
    page: parseAsInteger.withDefault(0),

    // IMP: DO NOT CHANGE WITHOUT CHECKING WITH THE BACKEND
    topTraders: parseAsBoolean.withDefault(topTraders),
    kolTraders: parseAsBoolean.withDefault(kolTraders),
    pageSize: parseAsInteger.withDefault(50),
    sortBy: parseAsStringLiteral(Object.values(SpotSortKey)).withDefault(
      SpotSortKey.AVG_BUY_AMOUNT
    ),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    tier: parseAsStringLiteral(Object.values(SpotTier)).withDefault(SpotTier.ALL_TIME),
  })
}

export default useSpotQueryState
