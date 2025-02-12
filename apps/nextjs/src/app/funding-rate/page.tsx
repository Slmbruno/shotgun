"use client"

import Head from "next/head"
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import FRStats from "./_components/FRStats"
import FundingRateChart from "./_components/FRStats/FundingRateChart"
import FundingRateTable from "./_components/FundingRateTable"
import Heatmap from "./_components/Heatmap"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { allProtocols } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

function FundingRate() {
  const [{ token, protocols }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
  })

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

      <div className="mt-5 flex flex-col gap-6 lg:flex-row">
        <FRStats denom={token} protocols={protocols} />

        <FundingRateChart token={token} protocols={protocols} />
      </div>
    </div>
  )
}

export default FundingRate
