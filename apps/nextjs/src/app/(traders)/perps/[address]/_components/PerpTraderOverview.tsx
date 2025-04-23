"use client"

import React, { useMemo } from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/Carousel"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier } from "@shotgun/types"

import { perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PerpTraderStats from "./PerpTraderStats"
import PortfolioStats from "./PortfolioStats"
import RankStats from "./RankStats"

const PerpTraderOverview = () => {
  const [{ protocol }] = usePerpTraderParams()

  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  const perpsAllTimeStatsQuery = useTierStatsQuery(perpsApiBaseUrl, {
    address,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

  const availableChains = useMemo(() => {
    const availableProtocols = envEnabledProtocols.filter((entry) =>
      perpsAllTimeStatsQuery.data?.protocols.includes(entry)
    )

    if (availableProtocols.length === 0) {
      return Array.from(new Set(envEnabledProtocols.map((protocol) => PROTOCOLS[protocol].chain)))
    }

    return Array.from(new Set(availableProtocols.map((protocol) => PROTOCOLS[protocol].chain)))
  }, [perpsAllTimeStatsQuery.data?.protocols])

  if (isDesktop) {
    return (
      <div className="mb-2 grid w-full grid-cols-2 gap-2 lg:grid-cols-3">
        <PerpTraderStats />

        <RankStats protocol={protocol} traderAddress={address} />

        <PortfolioStats traderAddress={address} chains={availableChains} />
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
            <PerpTraderStats />
          </CarouselItem>

          <CarouselItem>
            <RankStats protocol={protocol} traderAddress={address} />
          </CarouselItem>

          <CarouselItem>
            <PortfolioStats traderAddress={address} chains={availableChains} />
          </CarouselItem>
        </CarouselContent>

        <div className="bottom-0 flex w-full min-w-0 flex-1 items-center justify-between">
          <CarouselPrevious />
          <CarouselDotButtons />
          <CarouselNext />
        </div>
      </Carousel>
    </div>
  )
}

export default PerpTraderOverview
