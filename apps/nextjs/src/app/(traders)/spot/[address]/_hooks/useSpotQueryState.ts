import { parseAsStringEnum, useQueryStates } from "nuqs"

import { Tier } from "@shotgun/types"

const useSpotQueryState = () => {
  return useQueryStates({
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.WEEK),
  })
}

export default useSpotQueryState
