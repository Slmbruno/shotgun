"use client"

import Head from "next/head"
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import Combobox from "../open-interest/_components/Combobox"
import FRStats from "./_components/FRStats"
import FundingRateChart from "./_components/FRStats/FundingRateChart"
import FundingRateTable from "./_components/FundingRateTable"
import Heatmap from "./_components/Heatmap"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { TabButton } from "~/components/ui"

import { allProtocols } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

function FundingRate() {
  const [{ token, protocols, exchange }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
    exchange: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH), //TODO
  })

  return (
    <div className="relative flex w-full flex-col lg:p-5">
      <Head>
        <title>Funding Rate</title>
      </Head>

      <FeatureEnabled featureFlag="QA_TESTING">
        <Heatmap />
      </FeatureEnabled>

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

      <div className="mt-5 w-full flex-col gap-6 lg:flex-row">
        <FRStats denom={token} protocols={protocols} />

        <FundingRateChart token={token} protocols={protocols} />
      </div>

      <FundingRateTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />
    </div>
  )
}

export default FundingRate
