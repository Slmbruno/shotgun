"use client"

import React from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"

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
import PerpTraderStats from "./PerpTraderStats"
import PortfolioStats from "./PortfolioStats"
import RankStats from "./RankStats"

const PerpTraderOverview = () => {
  const [{ protocol }] = usePerpTraderParams()

  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="grid w-full grid-cols-2 gap-2 lg:grid-cols-3">
        <div className="rounded-xl bg-white/[0.02] px-4 py-3">
          <PerpTraderStats />
        </div>

        <div className="relative flex flex-col rounded-xl bg-white/[0.02] px-4 py-3">
          <RankStats protocol={protocol} traderAddress={address} />
        </div>

        <div className="flex flex-col rounded-xl bg-white/[0.02] px-4 py-3">
          <PortfolioStats traderAddress={address} chain={ChainKeys.ARBITRUM} />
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
            <PerpTraderStats />
          </CarouselItem>

          <CarouselItem>
            <RankStats protocol={protocol} traderAddress={address} />
          </CarouselItem>

          <CarouselItem>
            <PortfolioStats traderAddress={address} chain={ChainKeys.ARBITRUM} />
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

export default PerpTraderOverview
