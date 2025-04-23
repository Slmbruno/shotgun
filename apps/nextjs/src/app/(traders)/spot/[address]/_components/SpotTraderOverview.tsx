"use client"

import React from "react"
import { useParams } from "next/navigation"

import PortfolioStats from "~/app/(traders)/perps/[address]/_components/PortfolioStats"
import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/Carousel"

import { ChainKeys } from "@shotgun/types/chains"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import SpotTraderStats from "./SpotTraderStats"

const SpotTraderOverview = () => {
  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="mb-2 grid w-full grid-cols-2 gap-2">
        <SpotTraderStats address={address} />

        <PortfolioStats traderAddress={address} chains={[ChainKeys.SOLANA]} />
      </div>
    )
  }

  return (
    <div className="px-3 py-4">
      <Carousel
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

        <div className="bottom-0 flex w-full min-w-0 flex-1 items-center justify-between px-4">
          <CarouselPrevious />
          <CarouselDotButtons />
          <CarouselNext />
        </div>
      </Carousel>
    </div>
  )
}

export default SpotTraderOverview
