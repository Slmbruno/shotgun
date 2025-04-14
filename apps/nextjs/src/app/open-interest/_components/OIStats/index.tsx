import React from "react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useOIRankingQuery } from "@shotgun/hooks/open-interest"

import { TabButton } from "../../../../components/ui"
import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../../components/ui/Carousel"

import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { Side } from "@shotgun/types/open-interest"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import Combobox from "../Combobox"
import StatsGroup from "./StatsGroup"

type Props = {
  denom: string
  protocols: ProtocolKeys[]
}

const OIStats = ({ denom, protocols }: Props) => {
  const [exchange, setExchange] = useQueryState(
    "exchange",
    parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH)
  )

  const queryArgs = { exchange, protocols, denom, side: "BOTH" as Side }

  const isDesktop = useIsDesktop()

  const highestOIQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: false,
    ranking: "HIGHEST",
  })
  const lowestOIQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: false,
    ranking: "LOWEST",
  })
  const highestOI24hQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: true,
    ranking: "HIGHEST",
  })
  const lowestOI24hQuery = useOIRankingQuery(perpsApiBaseUrl, {
    ...queryArgs,
    by_24h: true,
    ranking: "LOWEST",
  })

  if (isDesktop)
    return (
      <div className="grid flex-1 grid-cols-2 gap-2">
        <StatsGroup title="Highest OI" query={highestOIQuery} />
        <StatsGroup title="Lowest OI" query={lowestOIQuery} />
        <StatsGroup title="Highest OI 24h change" query={highestOI24hQuery} percentage />
        <StatsGroup title="Lowest OI 24h change" query={lowestOI24hQuery} percentage />
      </div>
    )

  return (
    <>
      <h1 className="mt-5 px-4 text-lg font-semibold lg:mt-14 lg:mb-7 lg:px-0 lg:text-2xl">
        Stats
      </h1>

      <div className="mb-6 flex items-center justify-between px-4 py-3 lg:px-0 lg:py-0">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              secondary
              key={index}
              active={exchange === tab}
              onClick={() => setExchange(tab)}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>

        <Combobox />
      </div>

      <Carousel
        opts={{ loop: true }}
        // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
        className="h-[220px] w-full sm:h-[310px] md:w-1/4"
      >
        <CarouselContent className="h-full min-h-0 flex-1 pb-10">
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsGroup title="Highest OI" query={highestOIQuery} />
          </CarouselItem>
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsGroup title="Lowest OI" query={lowestOIQuery} />
          </CarouselItem>
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsGroup title="Highest OI 24h %" query={highestOI24hQuery} percentage />
          </CarouselItem>
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsGroup title="Lowest OI 24h %" query={lowestOI24hQuery} percentage />
          </CarouselItem>
        </CarouselContent>

        <div className="absolute bottom-0 flex w-full min-w-0 flex-1 items-center justify-between px-4">
          <CarouselPrevious />
          <CarouselDotButtons />
          <CarouselNext />
        </div>
      </Carousel>
    </>
  )
}

export default OIStats
