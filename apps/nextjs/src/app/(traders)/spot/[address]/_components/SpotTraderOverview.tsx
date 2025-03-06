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
      <div className="grid w-full grid-cols-2 gap-3 p-3 lg:grid-cols-3 lg:gap-2 lg:p-0">
        <div className="rounded-xl bg-white/[0.02] p-4">
          <SpotTraderStats address={address} />
        </div>

        <div className="rounded-xl bg-white/[0.02] p-4">
          <div className="grid size-full place-content-center text-center">
            <p>Number of Copiers</p>
            <p className="text-4xl">56</p>
          </div>
        </div>

        <div className="rounded-xl bg-white/[0.02] p-4">
          <PortfolioStats
            traderAddress={"0x4b711234ff5e444024afe00437f1e60dbcd2386a"}
            chain={ChainKeys.SOLANA}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="px-3 py-4">
      <Carousel
        className="relative grid w-full rounded-xl bg-white/[0.02] px-4 py-3"
        opts={{ loop: true }}
        // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
      >
        <CarouselContent>
          <CarouselItem>
            <SpotTraderStats address={address} />
          </CarouselItem>

          <CarouselItem>
            <div className="grid size-full place-content-center text-center">
              <p>Number of Copiers</p>
              <p className="text-4xl">56</p>
            </div>
          </CarouselItem>

          <CarouselItem>
            <PortfolioStats traderAddress={address} chain={ChainKeys.SOLANA} />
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
