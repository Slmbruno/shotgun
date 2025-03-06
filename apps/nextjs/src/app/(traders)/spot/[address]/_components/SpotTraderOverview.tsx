"use client"

import React from "react"
import { useParams } from "next/navigation"

import PortfolioStats from "~/app/(traders)/perps/[address]/_components/PortfolioStats"

import { ChainKeys } from "@shotgun/types/chains"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import SpotTraderStats from "./SpotTraderStats"

const SpotTraderOverview = () => {
  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  return (
    <div className="grid w-full grid-cols-2 gap-3 p-3 lg:grid-cols-3 lg:gap-2 lg:p-0">
      <div className="rounded-xl bg-white/[0.02] p-4">
        <SpotTraderStats address={address} />
      </div>

      <div className="rounded-xl bg-white/[0.02] p-4">
        <div className="grid size-full place-content-center text-center">
          <p>Number of Copiers</p>
          <p className="text-4xl">56</p>
        </div>
      </div>

      {isDesktop && (
        <div className="rounded-xl bg-white/[0.02] p-4">
          <PortfolioStats traderAddress={address} chain={ChainKeys.SOLANA} />
        </div>
      )}
    </div>
  )
}

export default SpotTraderOverview
