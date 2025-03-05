import { parseAsStringEnum, useQueryStates } from "nuqs"

import { Tier } from "@shotgun/types"

const useSpotAddressQueryState = () => {
  return useQueryStates({
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.WEEK),
  })
}

export default useSpotAddressQueryState
