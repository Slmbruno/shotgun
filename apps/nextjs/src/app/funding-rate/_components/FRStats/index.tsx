import React from "react"
import { parseAsStringEnum, useQueryStates } from "nuqs"

import { useFRRankingQuery } from "@shotgun/hooks/funding-rate"

import { TabButton } from "../../../../components/ui"
import Combobox from "~/app/open-interest/_components/Combobox"

import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"
import StatsGroup from "./StatsGroup"

type Props = {
  denom: string
  protocols: ProtocolKeys[]
}

const FRStats = ({ denom, protocols }: Props) => {
  const [{ exchange }, setParams] = useQueryStates({
    exchange: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
  })

  const queryArgs = { protocols, exchange, denom, limit: 5 }

  const lowestFRQuery = useFRRankingQuery(perpsApiBaseUrl, { ...queryArgs, ranking: "LOWEST" })
  const highestFRQuery = useFRRankingQuery(perpsApiBaseUrl, { ...queryArgs, ranking: "HIGHEST" })

  return (
    <div className="flex flex-1 flex-col">
      <h1 className="mb-4 text-lg font-semibold lg:text-2xl">Funding Rate Stats</h1>

      <div className="flex items-center justify-between px-4 lg:mb-6 lg:px-0">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              secondary
              key={index}
              active={exchange === tab}
              onClick={() => setParams({ exchange: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>

        <Combobox />
      </div>

      <div>
        <StatsGroup title="Highest Funding Rate" query={highestFRQuery} />
        <StatsGroup title="Lowest Funding Rate" query={lowestFRQuery} />
      </div>
    </div>
  )
}

export default React.memo(FRStats)
