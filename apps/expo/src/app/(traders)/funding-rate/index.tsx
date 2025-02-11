"use client"

import { useState } from "react"
import { ScrollView } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import { allProtocols } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

import FRChart from "~/FundingRate/FRChart"
import FRStats from "~/FundingRate/FRStats"
import FundingRateTable from "~/FundingRate/FundingRateTable"

function FundingRate() {
  const [token] = useState<string>("BTC")
  const [protocols] = useState<ProtocolKeys[]>(allProtocols)

  const headerHeight = useHeaderHeight()

  return (
    <ScrollView
      className="h-full bg-background"
      contentContainerStyle={{ paddingTop: headerHeight, paddingBottom: 100 }}
    >
      <FundingRateTable />

      <FRStats denom={token} protocols={protocols} />

      <FRChart token={token} protocols={protocols} />
    </ScrollView>
  )
}

export default FundingRate
