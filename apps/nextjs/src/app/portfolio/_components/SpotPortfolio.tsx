"use client"

import React from "react"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"
import SpotTraderTabs from "~/app/traders/spot/[address]/_components/SpotTraderTabs"
import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"

import { ChainKeys } from "@shotgun/types/chains"
import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenMetadata } from "@shotgun/types/pulsar"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import CloseTokenAccounts from "./Spot/CloseTokenAccounts/CloseTokenAccount"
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
  const portfolioQuery = useSpotPortfolioQuery(solanaApiBaseUrl, selectedWallet, true)
  const isDesktop = useIsDesktop()

  if (isDesktop) {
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
        <CloseTokenAccounts selectedWallet={selectedWallet} />

        <SpotTraderTabs
          walletAddress={selectedWallet}
          tabs={["Token Holdings", "Token Performance", "Trader Activity"]}
          userHoldings={true}
        />
      </>
    )
  }
  return (
    <>
      <Carousel
        className="px-3"
        opts={{ loop: true }}
        // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
      >
        <CarouselContent>
          <CarouselItem>
            <SpotPortfolioStats
              summary={portfolioQuery.data?.summary}
              isLoading={portfolioQuery.isLoading}
            />{" "}
          </CarouselItem>

          <CarouselItem>
            <PnlChart selectedWallet={selectedWallet} />
          </CarouselItem>

          <CarouselItem>
            <PortfolioStats traderAddress={selectedWallet} chains={[ChainKeys.SOLANA]} />
          </CarouselItem>
        </CarouselContent>

        <CarouselFooter />
      </Carousel>

      <SpotTraderTabs
        walletAddress={selectedWallet}
        tabs={["Token Holdings", "Trader Activity"]}
        userHoldings={true}
      />
    </>
  )
}

export default SpotPortfolio
