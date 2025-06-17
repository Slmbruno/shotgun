import React from "react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useOIRankingQuery } from "@shotgun/hooks/open-interest"

import { ExchangeType } from "@shotgun/types"
import { Side } from "@shotgun/types/open-interest"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"
import StatsGroup from "./StatsGroup"

type Props = {
  denom: string
  protocols: PerpsProtocolKeys[]
}

const OIStats = ({ denom, protocols }: Props) => {
  const [exchange] = useQueryState(
    "exchange",
    parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH)
  )

  const queryArgs = { exchange, protocols, denom, side: "BOTH" as Side }

  const highestOIQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: false,
    ranking: "HIGHEST",
  })
  const lowestOIQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: false,
    ranking: "LOWEST",
  })
  const highestOI24hQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: true,
    ranking: "HIGHEST",
  })
  const lowestOI24hQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: true,
    ranking: "LOWEST",
  })

  return (
    <div className="grid flex-1 grid-cols-2 gap-2">
      <StatsGroup title="Highest OI" query={highestOIQuery} />
      <StatsGroup title="Lowest OI" query={lowestOIQuery} />
      <StatsGroup title="Highest OI 24h change" query={highestOI24hQuery} percentage />
      <StatsGroup title="Lowest OI 24h change" query={lowestOI24hQuery} percentage />
    </div>
  )
}

export default OIStats
