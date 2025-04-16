import React from "react"

import { CardContent } from "~/components/Card"

import { ProtocolKeys } from "@shotgun/types/protocols"

import PolarChart from "./PolarChart"

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const RankStats = ({ traderAddress, protocol }: Props) => {
  return (
    <CardContent className="size-full">
      <h1 className="mb-3 text-center">Trader Rank</h1>

      <div className="grid size-full place-content-center">
        <PolarChart traderAddress={traderAddress} protocol={protocol} />
      </div>
    </CardContent>
  )
}

export default RankStats
