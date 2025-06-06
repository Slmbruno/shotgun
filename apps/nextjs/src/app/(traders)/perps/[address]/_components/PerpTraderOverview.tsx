"use client"

import React, { useMemo } from "react"
import { useParams, usePathname } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PerpTraderStats from "./PerpTraderStats"
import PortfolioStats from "./PortfolioStats"
import PositionBias from "./PositionBias"
import RankStats from "./RankStats"
import TopTradedAssets from "./TopTradedAssets"

const PerpTraderOverview = () => {
  const [{ protocol }] = usePerpTraderParams()

  const { address } = useParams<{ address: string }>()

  const pathname = usePathname()
  const isDesktop = useIsDesktop()

  const perpsAllTimeStatsQuery = useTierStatsQuery(
    perpsApiBaseUrl,
    {
      address,
      protocol: null,
      tier: Tier.ALL_TIME,
    },
    { enabled: protocol !== ProtocolKeys.HYPERLIQUID }
  )

  const availableChains = useMemo(() => {
    if (protocol === ProtocolKeys.HYPERLIQUID) {
      return [ChainKeys.HYPERLIQUID]
    }

    if (pathname.includes("my-wallet")) {
      return [ChainKeys.SOLANA]
    }

    const availableProtocols = envEnabledProtocols.filter((entry) =>
      perpsAllTimeStatsQuery.data?.protocols.includes(entry)
    )

    if (availableProtocols.length === 0) {
      return Array.from(new Set(envEnabledProtocols.map((protocol) => PROTOCOLS[protocol].chain)))
    }

    return Array.from(new Set(availableProtocols.map((protocol) => PROTOCOLS[protocol].chain)))
  }, [pathname, perpsAllTimeStatsQuery.data?.protocols, protocol])

  if (isDesktop) {
    return (
      <div className="relative mb-2 grid w-full grid-cols-2 gap-2 lg:grid-cols-3">
        <PerpTraderStats />

        {protocol === ProtocolKeys.HYPERLIQUID ? (
          <>
            <PositionBias />
          </>
        ) : (
          <>
            <RankStats protocol={protocol} traderAddress={address} />
          </>
        )}

        <TopTradedAssets traderAddress={address} />
        {/* <PortfolioStats traderAddress={address} chains={availableChains} /> */}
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
          <></>
        ) : (
          <>
            <CarouselItem>
              <RankStats protocol={protocol} traderAddress={address} />
            </CarouselItem>

            <CarouselItem>
              <PortfolioStats traderAddress={address} chains={availableChains} />
            </CarouselItem>
          </>
        )}
      </CarouselContent>

      <CarouselFooter />
    </Carousel>
  )
}

export default PerpTraderOverview
