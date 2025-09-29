"use client"

import React from "react"

import { useCombinedPortfolio } from "../_hooks/useCombinedPortfolio"

import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"
import SpotTraderTabs from "~/app/traders/spot/[address]/_components/SpotTraderTabs"
import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"

import { ChainKeys } from "@shotgun/types/chains"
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

const SpotPortfolio = ({ selectedWallets }: { selectedWallets: string[] }) => {
  const combinedPortfolio = useCombinedPortfolio(selectedWallets)

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <>
        <div className="grid w-full grid-cols-3 gap-2">
          <SpotPortfolioStats
            summary={combinedPortfolio.combined.summary}
            isLoading={combinedPortfolio.isLoading}
          />

          <PnlChart selectedWallets={selectedWallets} />

          <PortfolioStats selectedWallets={selectedWallets} chains={[ChainKeys.SOLANA]} />
        </div>

        <SpotTraderTabs
          walletAddresses={selectedWallets}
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
              summary={combinedPortfolio.combined.summary}
              isLoading={combinedPortfolio.isLoading}
            />{" "}
          </CarouselItem>

          <CarouselItem>
            <PnlChart selectedWallets={selectedWallets} />
          </CarouselItem>

          <CarouselItem>
            <PortfolioStats selectedWallets={selectedWallets} chains={[ChainKeys.SOLANA]} />
          </CarouselItem>
        </CarouselContent>

        <CarouselFooter />
      </Carousel>

      <SpotTraderTabs
        walletAddresses={selectedWallets}
        tabs={["Token Holdings", "Trader Activity"]}
        userHoldings={true}
      />
    </>
  )
}

export default SpotPortfolio
