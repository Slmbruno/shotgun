import { parseAsStringEnum, useQueryStates } from "nuqs"

import { SpotTier } from "@shotgun/types"

const useSpotAddressQueryState = () => {
  return useQueryStates({
    tier: parseAsStringEnum(Object.values(SpotTier)).withDefault(SpotTier.WEEK),
  })
}

export default useSpotAddressQueryState
