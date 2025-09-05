"use client"

import React from "react"
import { useParams } from "next/navigation"

import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PerpTraderStats from "./PerpTraderStats"
import PositionBias from "./PositionBias"
import RankStats from "./RankStats"
import TopTradedAssets from "./TopTradedAssets"

const PerpTraderOverview = () => {
  const { address, protocol } = useParams<{ address: string; protocol: PerpsProtocolKeys }>()

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="mb-5 grid w-full grid-cols-3 gap-4">
        <PerpTraderStats address={address} protocol={protocol} />

        {protocol === PerpsProtocolKeys.HYPERLIQUID ? (
          <PositionBias address={address} />
        ) : (
          <RankStats protocol={protocol} traderAddress={address} />
        )}

        <TopTradedAssets traderAddress={address} protocol={protocol} />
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
          <PerpTraderStats address={address} protocol={protocol} />
        </CarouselItem>

        {protocol === PerpsProtocolKeys.HYPERLIQUID ? (
          <CarouselItem>
            <PositionBias address={address} />
          </CarouselItem>
        ) : (
          <CarouselItem>
            <RankStats protocol={protocol} traderAddress={address} />
          </CarouselItem>
        )}

        <CarouselItem>
          <TopTradedAssets traderAddress={address} protocol={protocol} />
        </CarouselItem>
      </CarouselContent>

      <CarouselFooter />
    </Carousel>
  )
}

export default PerpTraderOverview
