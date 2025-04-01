import React from "react"

import { ProtocolKeys } from "@shotgun/types/protocols"

import PolarChart from "./PolarChart"

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const RankStats = ({ traderAddress, protocol }: Props) => {
  return (
    <div className="flex size-full flex-col">
      <h1 className="mb-3 text-center">Trader Rank</h1>

      <div className="grid size-full place-content-center">
        <PolarChart traderAddress={traderAddress} protocol={protocol} />
      </div>
    </div>
  )
}

export default RankStats
