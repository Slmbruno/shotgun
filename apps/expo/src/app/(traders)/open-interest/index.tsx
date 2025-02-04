"use client"

import { useState } from "react"
import { ScrollView } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import { allProtocols } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

import OIChart from "~/OpenInterest/OIChart"
import OIStats from "~/OpenInterest/OIStats"
import OpenInterestTable from "~/OpenInterest/OpenInterestTable"

function OpenInterest() {
  const [token] = useState<string>("BTC")
  const [protocols] = useState<ProtocolKeys[]>(allProtocols)

  const headerHeight = useHeaderHeight()

  return (
    <ScrollView
      className="h-full bg-background"
      contentContainerStyle={{ paddingTop: headerHeight, paddingBottom: 100 }}
    >
      <OpenInterestTable />

      <OIStats denom={token} protocols={protocols} />

      <OIChart token={token} protocols={protocols} />
    </ScrollView>
  )
}

export default OpenInterest
