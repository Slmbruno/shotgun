import { parseAsInteger, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import { Tier } from "@shotgun/types"

import { envEnabledProtocols } from "~/constants/protocols"

const usePerpTraderParams = () => {
  return useQueryStates({
    protocol: parseAsStringEnum(envEnabledProtocols),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    closedTradeId: parseAsString,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
  })
}

export default usePerpTraderParams
