import React from "react"
import { UseQueryResult } from "@tanstack/react-query"

import { Image, Skeleton } from "../../../components/ui"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../components/ui/Carousel"
import { ProtocolKeys, PROTOCOLS } from "../../../constants/protocols"
import { useCurrencyFormatter, useIsDesktop } from "../../../hooks"
import { ExchangeType } from "../../../types"
import { cn } from "../../../utils"
import { formatPercentage } from "../../../utils/format"
import useOIRankingQuery, { OIRanking } from "../hooks/useOIRankingQuery"

const StatsCard = ({
  title,
  query,
  percentage = false,
}: {
  title: string
  query: UseQueryResult<OIRanking, Error>
  percentage?: boolean
  isLoading?: boolean
}) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex-1 rounded-lg border-border-background lg:border lg:p-4">
      <h2 className="mb-4 whitespace-nowrap">{title}</h2>

      <div className="flex h-[116px] flex-col gap-3">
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
          : Object.entries(query.data || {})
              .slice(0, 4)
              .map(([protocol, entry]) => {
                const value = percentage ? entry.change_24h : entry.value

                return (
                  <div key={protocol} className="flex items-center justify-between">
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
  exchange: ExchangeType
  protocols: ProtocolKeys[]
}

const OIStats = ({ denom, exchange, protocols }: Props) => {
  const highestOIQuery = useOIRankingQuery({
    exchange,
    protocols,
    denom,
    by_24h: false,
    ranking: "HIGHEST",
    side: "BOTH",
  })

  const lowestOIQuery = useOIRankingQuery({
    exchange,
    protocols,
    denom,
    by_24h: false,
    ranking: "LOWEST",
    side: "BOTH",
  })

  const highestOI24hQuery = useOIRankingQuery({
    exchange,
    protocols,
    denom,
    by_24h: true,
    ranking: "HIGHEST",
    side: "BOTH",
  })

  const lowestOI24hQuery = useOIRankingQuery({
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
    <Carousel className="mx-14 max-w-screen-sm">
      <CarouselContent>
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
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}

export default OIStats
