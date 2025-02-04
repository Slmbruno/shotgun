"use client"

import Head from "next/head"
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import { useIsDesktop } from "../../hooks"

import { TabButton } from "../../components/ui"
import { ComboboxDemo } from "../open-interest/_components/Combobox"
import FRStats from "./_components/FRStats"
import FundingRateChart from "./_components/FundingRateChart"
import FundingRateTable from "./_components/FundingRateTable"
import Heatmap from "./_components/Heatmap"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { allProtocols } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

function FundingRate() {
  const [{ token, protocols, secondaryTab }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
  })

  const isDesktop = useIsDesktop()

  return (
    <div className="relative flex w-full flex-col lg:p-5">
      <Head>
        <title>Funding Rate</title>
      </Head>

      <FeatureEnabled featureFlag="QA_TESTING">
        <Heatmap />
      </FeatureEnabled>

      <FundingRateTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />

      <h1 className="mb-3 mt-5 px-4 text-lg font-semibold lg:mb-7 lg:mt-14 lg:px-0 lg:text-2xl">
        Funding Rate Stats
      </h1>

      <div className="flex items-center justify-between px-4 lg:mb-6 lg:px-0">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              secondary
              key={index}
              active={secondaryTab === tab}
              onClick={() => setParams({ secondaryTab: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>

        <ComboboxDemo />
      </div>

      {!isDesktop && <FRStats denom={token} exchange={secondaryTab} protocols={protocols} />}

      <div className="flex gap-6">
        {isDesktop && <FRStats denom={token} exchange={secondaryTab} protocols={protocols} />}

        <FundingRateChart token={token} protocols={protocols} />
      </div>
    </div>
  )
}

export default FundingRate
