"use client"

import React from "react"
import { useParams } from "next/navigation"

import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"

import { ProtocolKeys } from "@shotgun/types/protocols"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PerpTraderStats from "./PerpTraderStats"
import PositionBias from "./PositionBias"
import RankStats from "./RankStats"
import TopTradedAssets from "./TopTradedAssets"

const PerpTraderOverview = () => {
  const { address, protocol } = useParams<{ address: string; protocol: ProtocolKeys }>()

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="relative mb-2 grid w-full grid-cols-2 gap-2 lg:grid-cols-3">
        <PerpTraderStats />

        {protocol === ProtocolKeys.HYPERLIQUID ? (
          <PositionBias />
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
          <PerpTraderStats />
        </CarouselItem>

        {protocol == ProtocolKeys.HYPERLIQUID ? (
          <CarouselItem>
            <PositionBias />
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
