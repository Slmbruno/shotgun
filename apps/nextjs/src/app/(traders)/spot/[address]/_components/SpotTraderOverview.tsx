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

const Card = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-white/[0.03] bg-white/[0.02] px-4 py-3">
      {children}
    </div>
  )
}

const SpotTraderOverview = () => {
  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="mb-2 grid w-full grid-cols-2 gap-2">
        <Card>
          <SpotTraderStats address={address} />
        </Card>

        <Card>
          <PortfolioStats traderAddress={address} chains={[ChainKeys.SOLANA]} />
        </Card>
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
