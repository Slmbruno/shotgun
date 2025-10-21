"use client"

import React from "react"

import { useCombinedPortfolio } from "../_hooks/useCombinedPortfolio"

import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"
import SpotTraderTabs from "~/app/traders/spot/[address]/_components/SpotTraderTabs"

import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenMetadata } from "@shotgun/types/pulsar"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PnlChart from "./Spot/PnlChart"
import SpotPortfolioStats from "./Spot/SpotPortfolioStats"

//TODO: move to @shotgun/types
export type PortfolioTokenConverted = {
  wallet_address: string | string[]
  token_address: string
  decimals: number | null
  balance: number
  balanceValue: number
  avgBuy: number
  avgSell: number
  token?: PulsarTokenMetadata
  price: number | null
} & PortfolioToken

const SpotPortfolio = ({
  selectedWallets,
  selectedTab,
}: {
  selectedWallets: string[]
  selectedTab: string
}) => {
  const combinedPortfolio = useCombinedPortfolio(selectedWallets)

  const isDesktop = useIsDesktop()

  return (
    <>
      {(isDesktop || selectedTab === "Stats") && (
        <div className="grid w-full grid-cols-1 gap-2 p-2 lg:grid-cols-3 lg:p-0">
          <SpotPortfolioStats
            summary={combinedPortfolio.combined.summary}
            isLoading={combinedPortfolio.isLoading}
          />

          <PnlChart selectedWallets={selectedWallets} />

          <PortfolioStats selectedWallets={selectedWallets} />
        </div>
      )}

      {(isDesktop || selectedTab === "Tables") && (
        <SpotTraderTabs
          walletAddresses={selectedWallets}
          tabs={["Token Holdings", "Token Performance", "Trader Activity"]}
          userHoldings={true}
        />
      )}
    </>
  )
}

export default SpotPortfolio
