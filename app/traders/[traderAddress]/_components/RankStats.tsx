import React from "react"

import { ProtocolKeys } from "~/constants/protocols"
import PolarChart from "./PolarChart"

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const RankStats = ({ traderAddress, protocol }: Props) => {
  return (
    <div>
      <h1>Trader Rank</h1>

      <div className="h-64">
        <div className="flex justify-center">
          <PolarChart traderAddress={traderAddress} protocol={protocol} />
        </div>
      </div>
    </div>
  )
}

export default RankStats
