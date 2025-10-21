"use client"

import React from "react"
import { useParams } from "next/navigation"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import PerpTraderStats from "./PerpTraderStats"
import PositionBias from "./PositionBias"
import RankStats from "./RankStats"
import TopTradedAssets from "./TopTradedAssets"

const PerpTraderOverview = ({ className = "" }: { className?: string }) => {
  const { address, protocol } = useParams<{ address: string; protocol: PerpsProtocolKeys }>()

  return (
    <div className={cn("mb-5 grid w-full grid-cols-1 gap-4 lg:grid-cols-3", className)}>
      <PerpTraderStats address={address} protocol={protocol} />

      {protocol === PerpsProtocolKeys.HYPERLIQUID ? (
        <PositionBias address={address} />
      ) : (
        <RankStats protocol={protocol} traderAddress={address} />
      )}

      <TopTradedAssets traderAddress={address} protocol={protocol} />
    </div>
  )
}

export default PerpTraderOverview
