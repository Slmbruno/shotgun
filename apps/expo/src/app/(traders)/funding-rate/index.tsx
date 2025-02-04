"use client"

import { useState } from "react"
import { ScrollView } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import { allProtocols } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

import FRHistory from "~/FundingRate/FRHistory"
import FRStats from "~/FundingRate/FRStats"
import FundingRateTable from "~/FundingRate/FundingRateTable"

function FundingRate() {
  const [protocols] = useState<ProtocolKeys[]>(allProtocols)
  const [token] = useState<string>("BTC")
  const headerHeight = useHeaderHeight()

  return (
    <ScrollView
      className="h-full bg-background"
      contentContainerStyle={{ paddingTop: headerHeight, paddingBottom: 100 }}
    >
      <FundingRateTable />

      <FRStats denom={token} protocols={protocols} />

      <FRHistory />
    </ScrollView>
  )
}

export default FundingRate
