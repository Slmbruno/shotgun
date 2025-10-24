"use client"

import React from "react"
import { useParams } from "next/navigation"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import PnlChart from "~/app/portfolio/_components/Spot/PnlChart"
import SpotPortfolioStats from "~/app/portfolio/_components/Spot/SpotPortfolioStats"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"

import { cn } from "@shotgun/utils"

import { solanaApiBaseUrl } from "~/constants"

const SpotTraderOverview = ({ className = "" }: { className?: string }) => {
  const { address } = useParams<{ address: string }>()

  const { spotWallets } = useWalletDataClient()

  const statsQuery = useSpotPortfolioQuery(
    solanaApiBaseUrl,
    address,
    spotWallets.some((w) => w.address === address)
  )

  return (
    <div
      className={cn(
        "grid w-full auto-rows-[minmax(0,320px)] grid-cols-1 gap-4 lg:mb-5 lg:grid-cols-3",
        className
      )}
    >
      <SpotPortfolioStats summary={statsQuery.data?.summary} isLoading={statsQuery.isLoading} />
      <PnlChart selectedWallets={[address]} />
      <PortfolioStats selectedWallets={[address]} />
    </div>
  )
}

export default SpotTraderOverview
