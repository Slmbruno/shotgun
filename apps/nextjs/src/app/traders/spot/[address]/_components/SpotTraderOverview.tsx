"use client"

import React from "react"
import { useParams } from "next/navigation"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import PnlChart from "~/app/portfolio/spot/_components/PnlChart"
import SpotPortfolioStats from "~/app/portfolio/spot/_components/SpotPortfolioStats"
import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"
import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"

import { ChainKeys } from "@shotgun/types/chains"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import SpotTraderStats from "./SpotTraderStats"

const SpotTraderOverview = () => {
  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  const statsQuery = useSpotPortfolioQuery(solanaApiBaseUrl, address)

  if (isDesktop) {
    return (
      <div className="mb-2 grid w-full grid-cols-3 gap-2">
        {/* <SpotTraderStats address={address} /> */}

        <SpotPortfolioStats summary={statsQuery.data?.summary} isLoading={statsQuery.isLoading} />

        <PnlChart selectedWallet={address} />

        <PortfolioStats traderAddress={address} chains={[ChainKeys.SOLANA]} />
      </div>
    )
  }

  return (
    <Carousel
      className="px-3"
      opts={{ loop: true }}
      // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
    >
      <CarouselContent>
        <CarouselItem>
          <SpotTraderStats address={address} />
        </CarouselItem>

        <CarouselItem>
          <PortfolioStats traderAddress={address} chains={[ChainKeys.SOLANA]} />
        </CarouselItem>
      </CarouselContent>

      <CarouselFooter />
    </Carousel>
  )
}

export default SpotTraderOverview
