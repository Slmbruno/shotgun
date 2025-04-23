import React from "react"

import { Card, CardContent } from "~/components/Card"

import { ProtocolKeys } from "@shotgun/types/protocols"

import PolarChart from "./PolarChart"

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const RankStats = ({ traderAddress, protocol }: Props) => {
  return (
    <Card className="size-full">
      <CardContent className="size-full">
        <h1 className="mb-3 text-center">Trader Rank</h1>

        <div className="grid size-full place-content-center">
          <PolarChart traderAddress={traderAddress} protocol={protocol} />
        </div>
      </CardContent>
    </Card>
  )
}

export default RankStats
