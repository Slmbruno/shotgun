"use client"

import React from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useIsDesktop } from "~/hooks"

import { ChainKeys } from "@shotgun/types/chains"

import PerpTraderStats from "./PerpTraderStats"
import PortfolioStats from "./PortfolioStats"
import RankStats from "./RankStats"
import StatsCarousel from "./StatsCarousel"

const PerpTraderOverview = () => {
  const [{ protocol }] = usePerpTraderParams()

  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  return (
    <div className="grid w-full grid-cols-2 gap-2 p-3 lg:mb-8 lg:grid-cols-3 lg:p-0">
      <div className="rounded-xl bg-white/[0.02] px-4 py-3">
        <PerpTraderStats />
      </div>

      <div className="relative flex flex-col rounded-xl bg-white/[0.02] px-4 py-3">
        {isDesktop ? (
          <RankStats protocol={protocol} traderAddress={address} />
        ) : (
          <div>
            <StatsCarousel protocol={protocol} traderAddress={address} />
          </div>
        )}
      </div>

      {isDesktop && (
        <div className="flex flex-col rounded-xl bg-white/[0.02] px-4 py-3">
          <PortfolioStats traderAddress={address} chain={ChainKeys.ARBITRUM} />
        </div>
      )}
    </div>
  )
}

export default PerpTraderOverview
