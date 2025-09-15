"use client"

import React from "react"
import { useParams } from "next/navigation"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import PnlChart from "~/app/portfolio/_components/Spot/PnlChart"
import SpotPortfolioStats from "~/app/portfolio/_components/Spot/SpotPortfolioStats"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import PortfolioStats from "~/app/traders/perps/[address]/[protocol]/_components/PortfolioStats"
import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"

import { ChainKeys } from "@shotgun/types/chains"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const SpotTraderOverview = () => {
  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  const { spotWallets } = useWalletDataClient()

  const statsQuery = useSpotPortfolioQuery(
    solanaApiBaseUrl,
    address,
    spotWallets.some((w) => w.address === address)
  )

  if (isDesktop) {
    return (
      <div className="mb-5 grid w-full grid-cols-3 gap-4">
        <SpotPortfolioStats summary={statsQuery.data?.summary} isLoading={statsQuery.isLoading} />
        <PnlChart selectedWallets={[address]} />
        <PortfolioStats selectedWallets={[address]} chains={[ChainKeys.SOLANA]} />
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
          <SpotPortfolioStats summary={statsQuery.data?.summary} isLoading={statsQuery.isLoading} />
        </CarouselItem>

        <CarouselItem>
          <PortfolioStats selectedWallets={[address]} chains={[ChainKeys.SOLANA]} />
        </CarouselItem>
      </CarouselContent>

      <CarouselFooter />
    </Carousel>
  )
}

export default SpotTraderOverview
