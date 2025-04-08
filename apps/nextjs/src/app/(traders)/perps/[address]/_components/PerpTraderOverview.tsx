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

const Card = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-white/[0.03] bg-white/[0.02] px-4 py-3">
      {children}
    </div>
  )
}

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

  console.log(availableChains)
  if (isDesktop) {
    return (
      <div className="mb-2 grid w-full grid-cols-2 gap-2 lg:grid-cols-3">
        <Card>
          <PerpTraderStats />
        </Card>

        <Card>
          <RankStats protocol={protocol} traderAddress={address} />
        </Card>

        <Card>
          <PortfolioStats traderAddress={address} chains={availableChains} />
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
            <PerpTraderStats />
          </CarouselItem>

          <CarouselItem>
            <RankStats protocol={protocol} traderAddress={address} />
          </CarouselItem>

          <CarouselItem>
            <PortfolioStats traderAddress={address} chains={availableChains} />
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
