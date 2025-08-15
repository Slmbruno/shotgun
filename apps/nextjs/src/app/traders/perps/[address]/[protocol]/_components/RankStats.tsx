import React from "react"

import { Card, CardContent } from "~/components/Card"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import PolarChart from "./PolarChart"

type Props = {
  protocol: PerpsProtocolKeys
  traderAddress: string
}

const RankStats = ({ traderAddress, protocol }: Props) => {
  return (
    <Card className="size-full h-[314px]">
      <CardContent className="size-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-center text-base font-medium">Trader Rank</h1>
          <p className="text-foreground-tertiary text-center text-base opacity-60">
            Compare trader all time stats{" "}
          </p>
        </div>

        <div className="grid size-full place-content-center">
          <div className="absolute-center size-full h-1/2 w-1/3 rounded-full bg-white/[0.08] blur-[50px]" />
          <PolarChart traderAddress={traderAddress} protocol={protocol} />
        </div>
      </CardContent>
    </Card>
  )
}

export default RankStats
