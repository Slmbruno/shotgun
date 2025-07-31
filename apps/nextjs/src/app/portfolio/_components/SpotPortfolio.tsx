"use client"

import React from "react"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"
import SpotTraderTabs from "~/app/traders/spot/[address]/_components/SpotTraderTabs"

import { ChainKeys } from "@shotgun/types/chains"
import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenMetadata } from "@shotgun/types/pulsar"

import { solanaApiBaseUrl } from "~/constants"
import PnlChart from "./Spot/PnlChart"
import SpotPortfolioStats from "./Spot/SpotPortfolioStats"

//TODO: move to @shotgun/types
export type PortfolioTokenConverted = {
  wallet_address: string
  token_address: string
  decimals: number | null
  balance: number
  balanceValue: number
  avgBuy: number
  avgSell: number
  token?: PulsarTokenMetadata
  price: number | null
} & PortfolioToken

const SpotPortfolio = ({ selectedWallet }: { selectedWallet: string }) => {
  const portfolioQuery = useSpotPortfolioQuery(solanaApiBaseUrl, selectedWallet)

  return (
    <>
      <div className="grid w-full grid-cols-3 gap-2">
        <SpotPortfolioStats
          summary={portfolioQuery.data?.summary}
          isLoading={portfolioQuery.isLoading}
        />

        <PnlChart selectedWallet={selectedWallet} />

        <PortfolioStats traderAddress={selectedWallet} chains={[ChainKeys.SOLANA]} />
      </div>

      <SpotTraderTabs
        walletAddress={selectedWallet}
        tabs={["Token Holdings", "Trader Activity"]}
        userHoldings={true}
      />
    </>
  )
}

export default SpotPortfolio
