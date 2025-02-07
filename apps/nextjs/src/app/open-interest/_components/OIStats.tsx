import React from "react"
import { UseQueryResult } from "@tanstack/react-query"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useCurrencyFormatter, useIsDesktop } from "../../../hooks"
import { useOIRankingQuery } from "@shotgun/hooks/open-interest"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { Image, Skeleton, TabButton } from "../../../components/ui"
import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../components/ui/Carousel"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { OIRanking } from "@shotgun/types/open-interest"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { ComboboxDemo } from "./Combobox"

const StatsCard = ({
  title,
  query,
  percentage = false,
}: {
  title: string
  query: UseQueryResult<OIRanking, Error>
  percentage?: boolean
}) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex-1 rounded-lg border-border-background lg:border lg:p-4">
      <h2 className="mb-4 whitespace-nowrap">{title}</h2>

      <div className="flex h-[100px] flex-col gap-3">
        {query.isLoading
          ? Array(4)
              .fill({})
              .map((_, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-4 rounded-full border border-border-secondary" />
                    <Skeleton className="h-5 w-20" />
                  </div>

                  <Skeleton className="h-5 w-20" />
                </div>
              ))
          : Object.entries(query.data ?? {})
              .slice(0, 4)
              .map(([protocol, entry]) => {
                const value = percentage ? entry.change_24h : entry.value

                return (
                  <div
                    key={protocol}
                    className="lg:txt-sm flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Image
                        alt=""
                        src={PROTOCOLS[protocol as ProtocolKeys].image}
                        className="size-4 rounded-full border border-border-secondary"
                      />
                      <p className="text-text-secondary">
                        {PROTOCOLS[protocol as ProtocolKeys].name}
                      </p>
                    </div>

                    <p
                      className={cn({
                        "text-text-muted": value === null,
                        "text-[#80C69A]": value && value > 0,
                        "text-[#E57070]": value && value < 0,
                      })}
                    >
                      {percentage
                        ? formatPercentage(value)
                        : formatCurrency(value, { abbreviate: true })}
                    </p>
                  </div>
                )
              })}
      </div>
    </div>
  )
}

type Props = {
  denom: string
  protocols: ProtocolKeys[]
}

const OIStats = ({ denom, protocols }: Props) => {
  const [exchange, setExchange] = useQueryState(
    "exchange",
    parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH)
  )

  const highestOIQuery = useOIRankingQuery(apiBaseUrl, {
    exchange,
    protocols,
    denom,
    by_24h: false,
    ranking: "HIGHEST",
    side: "BOTH",
  })

  const lowestOIQuery = useOIRankingQuery(apiBaseUrl, {
    exchange,
    protocols,
    denom,
    by_24h: false,
    ranking: "LOWEST",
    side: "BOTH",
  })

  const highestOI24hQuery = useOIRankingQuery(apiBaseUrl, {
    exchange,
    protocols,
    denom,
    by_24h: true,
    ranking: "HIGHEST",
    side: "BOTH",
  })

  const lowestOI24hQuery = useOIRankingQuery(apiBaseUrl, {
    exchange,
    protocols,
    denom,
    by_24h: true,
    ranking: "LOWEST",
    side: "BOTH",
  })

  const isDesktop = useIsDesktop()

  if (isDesktop)
    return (
      <div className="flex flex-wrap gap-6">
        <StatsCard title="Highest OI" query={highestOIQuery} />
        <StatsCard title="Lowest OI" query={lowestOIQuery} />
        <StatsCard title="Highest OI 24h change" query={highestOI24hQuery} percentage />
        <StatsCard title="Lowest OI 24h change" query={lowestOI24hQuery} percentage />
      </div>
    )

  return (
    <>
      <h1 className="mb-3 mt-5 px-4 text-lg font-semibold lg:mb-7 lg:mt-14 lg:px-0 lg:text-2xl">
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

        <ComboboxDemo />
      </div>

      <Carousel
        opts={{ loop: true }}
        // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
        className="h-[220px] w-full sm:h-[310px] md:w-1/4"
      >
        <CarouselContent className="h-full min-h-0 flex-1 pb-10">
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsCard title="Highest OI" query={highestOIQuery} />
          </CarouselItem>
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsCard title="Lowest OI" query={lowestOIQuery} />
          </CarouselItem>
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsCard title="Highest OI 24h %" query={highestOI24hQuery} percentage />
          </CarouselItem>
          <CarouselItem className="basis-1/2 lg:basis-1/4">
            <StatsCard title="Lowest OI 24h %" query={lowestOI24hQuery} percentage />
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
