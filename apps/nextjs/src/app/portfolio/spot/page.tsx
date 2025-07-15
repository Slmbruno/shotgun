"use client"

import React, { useState } from "react"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import PnlChart from "./_components/PnlChart"
import SpotPortfolioStats from "./_components/SpotPortfolioStats"
import WalletSelectDropdown from "~/app/swap/_components/WalletSelectDropdown"
import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"
import SpotTraderTabs from "~/app/traders/spot/[address]/_components/SpotTraderTabs"

import { ChainKeys } from "@shotgun/types/chains"
import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenMetadata } from "@shotgun/types/pulsar"
import { useAccountStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"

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

const SpotTraderPage = () => {
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [selectedWallet, setSelectedWallet] = useState<string>(primaryWallet ?? "")

  const portfolioQuery = useSpotPortfolioQuery(solanaApiBaseUrl, selectedWallet)

  return (
    <div className="max-w-container mx-auto flex size-full flex-col gap-2 pt-4 lg:p-5">
      <div className="flex items-center justify-between">
        <p className="text-2xl">Spot Portfolio</p>

        <WalletSelectDropdown wallet={selectedWallet} setSelectedWallet={setSelectedWallet} />
      </div>

      <div className="grid w-full grid-cols-3 gap-2">
        <SpotPortfolioStats
          summary={portfolioQuery.data?.summary}
          isLoading={portfolioQuery.isLoading}
        />

        <PnlChart selectedWallet={selectedWallet} />

        <PortfolioStats traderAddress={selectedWallet} chains={[ChainKeys.SOLANA]} />
      </div>

      <SpotTraderTabs walletAddress={selectedWallet} />
    </div>
  )
}

export default SpotTraderPage
