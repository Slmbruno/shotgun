import React from "react"

import { ProtocolKeys } from "@shotgun/types/protocols"

import PolarChart from "./PolarChart"

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const RankStats = ({ traderAddress, protocol }: Props) => {
  return (
    <div>
      <h1>Trader Rank</h1>

      <PolarChart traderAddress={traderAddress} protocol={protocol} />
    </div>
  )
}

export default RankStats
