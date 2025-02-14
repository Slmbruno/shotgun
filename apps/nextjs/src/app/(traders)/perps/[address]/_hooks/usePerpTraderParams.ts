import { parseAsStringEnum, useQueryStates } from "nuqs"

import { Tier } from "@shotgun/types"

import { envEnabledProtocols } from "~/constants/protocols"

const usePerpTraderParams = () => {
  return useQueryStates({
    protocol: parseAsStringEnum(envEnabledProtocols),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
  })
}

export default usePerpTraderParams
