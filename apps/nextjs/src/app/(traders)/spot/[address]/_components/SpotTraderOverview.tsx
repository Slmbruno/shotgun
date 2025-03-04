"use client"

import React from "react"

import PortfolioStats from "~/app/(traders)/perps/[address]/_components/PortfolioStats"

import { ChainKeys } from "@shotgun/types/chains"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import SpotTraderStats from "./SpotTraderStats"

const SpotTraderOverview = () => {
  const isDesktop = useIsDesktop()

  return (
    <div className="grid w-full grid-cols-2 gap-3 p-3 lg:grid-cols-3 lg:gap-2 lg:p-0">
      <div className="rounded-xl bg-white/[0.02] p-4">
        <SpotTraderStats />
      </div>

      <div className="rounded-xl bg-white/[0.02] p-4">
        <div className="grid size-full place-content-center text-center">
          <p>Number of Copiers</p>
          <p className="text-4xl">56</p>
        </div>
      </div>

      {isDesktop && (
        <div className="rounded-xl bg-white/[0.02] p-4">
          <PortfolioStats
            traderAddress={"0x4b711234ff5e444024afe00437f1e60dbcd2386a"}
            chain={ChainKeys.SOLANA}
          />
        </div>
      )}
    </div>
  )
}

export default SpotTraderOverview
