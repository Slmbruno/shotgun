import React from "react"
import { parseAsStringEnum, useQueryStates } from "nuqs"

import { useFRRankingQuery } from "@shotgun/hooks/funding-rate"

import { ExchangeType } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"
import StatsGroup from "./StatsGroup"

type Props = {
  denom: string
  protocols: PerpsProtocolKeys[]
}

const FRStats = ({ denom, protocols }: Props) => {
  const [{ exchange }] = useQueryStates({
    exchange: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
  })

  const queryArgs = { protocols, exchange, denom, limit: 5 }

  const lowestFRQuery = useFRRankingQuery(perpsApiBaseUrl, { ...queryArgs, ranking: "LOWEST" })
  const highestFRQuery = useFRRankingQuery(perpsApiBaseUrl, { ...queryArgs, ranking: "HIGHEST" })

  return (
    <div className="flex gap-2 lg:flex-[0.25] lg:flex-col">
      <StatsGroup title="Highest Funding Rate" query={highestFRQuery} />
      <StatsGroup title="Lowest Funding Rate" query={lowestFRQuery} />
    </div>
  )
}

export default React.memo(FRStats)
