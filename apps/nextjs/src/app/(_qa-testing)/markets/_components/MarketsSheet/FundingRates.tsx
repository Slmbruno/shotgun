"use client"

import React, { useMemo, useState } from "react"
import { chunk } from "lodash" // Lodash for chunking arrays

import { Loader } from "lucide-react"

import { useFundingRateByTokensAndProtocols } from "../../_hooks"
import { useIsDesktop } from "../../../../../hooks"
import { useTokenPriceTimeSeriesQuery } from "@shotgun/hooks"
import {
  useFRTimeSeriesByProtocolQuery,
  useFRTimeSeriesByTokenQuery,
} from "@shotgun/hooks/funding-rate"

import { Image } from "../../../../../components/ui"
import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../../../components/ui/Carousel"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../../components/ui/Select"
import FundingRateChart from "../../../../funding-rate/_components/FundingRateChart"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { AggregationType, Tier, tierLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"
import { mapSeriesData } from "@shotgun/utils/timeSeries"

import { apiBaseUrl } from "~/constants"

const ITEMS_PER_SLIDE = 5

type Props = {
  tokens: string[]
  protocols: ProtocolKeys[]
  aggregateBy: AggregationType
}

const FundingRates = ({ protocols, tokens, aggregateBy }: Props) => {
  const [tier, setTier] = useState(Tier.WEEK)

  const isDesktop = useIsDesktop()

  const { data } = useFundingRateByTokensAndProtocols({
    tokens,
    protocols,
    aggregateBy,
  })

  const frTimeSeriesByProtocolQuery = useFRTimeSeriesByProtocolQuery(apiBaseUrl, {
    tier,
    protocols,
    token: tokens[0] ?? "",
  })
  const frTimeSeriesByTokenQuery = useFRTimeSeriesByTokenQuery(apiBaseUrl, {
    tier,
    tokens,
    protocol: protocols[0],
  })

  const { data: seriesData, isSeriesLoading } = useMemo(() => {
    const dataSelected =
      aggregateBy === "PROTOCOL" ? frTimeSeriesByProtocolQuery : frTimeSeriesByTokenQuery

    return {
      data: dataSelected.data.map((entry) => ({
        name: entry.name,
        series: mapSeriesData(entry.data?.timeseries ?? {}),
      })),
      isSeriesLoading:
        aggregateBy === "PROTOCOL"
          ? frTimeSeriesByProtocolQuery.isLoading
          : frTimeSeriesByTokenQuery.isLoading,
    }
  }, [aggregateBy, frTimeSeriesByProtocolQuery, frTimeSeriesByTokenQuery])

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery(apiBaseUrl, {
    token: tokens[0] ?? "",
    tier,
  })

  const tokenPriceTimeSeries = useMemo(() => {
    return {
      data: mapSeriesData(tokenPriceTimeSeriesQuery.data?.timeseries ?? {}),
      name: tokens[0] + " Price",
    }
  }, [tokenPriceTimeSeriesQuery.data?.timeseries, tokens])

  return (
    <>
      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="flex items-center justify-between">
          <p className="text-text-secondary">Current Funding Rates:</p>
        </div>

        <Carousel
          opts={{ loop: true }}
          // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
        >
          <CarouselContent>
            {chunk(data ?? [], ITEMS_PER_SLIDE).map((chunkedData, chunkIndex) => (
              <CarouselItem key={chunkIndex} className="basis-1/2 lg:basis-1/3">
                <div className="flex flex-col gap-4">
                  {chunkedData.map((entry, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {entry.aggregate_by === "TOKEN" ? (
                          <>
                            <Image
                              alt=""
                              src={entry.token.image}
                              className="size-4 shrink-0 rounded-full border border-border-secondary"
                            />
                            <p className="text-text-secondary">{entry.token.denom}</p>
                          </>
                        ) : (
                          <>
                            <Image
                              alt=""
                              src={PROTOCOLS[entry.protocol].image}
                              className="size-4 shrink-0 rounded-full border border-border-secondary"
                            />
                            <p className="text-text-secondary">{PROTOCOLS[entry.protocol].name}</p>
                          </>
                        )}
                      </div>

                      <p
                        className={cn({
                          "text-[#E57070]": entry.value < 0,
                          "text-[#80C69A]": entry.value > 0,
                        })}
                      >
                        {formatPercentage(entry.value, { decimals: 4 })}
                      </p>
                    </div>
                  ))}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          <div className="bottom-0 flex w-full min-w-0 flex-1 items-center justify-between px-4">
            <CarouselPrevious />
            <CarouselDotButtons />
            <CarouselNext />
          </div>
        </Carousel>

        <div className="grid grid-cols-2 grid-rows-3 gap-x-6 gap-y-2 lg:grid-cols-4">
          {/* {isLoading
            ? Array(20)
                .fill({})
                .map((_, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-4 shrink-0 rounded-full border border-border-secondary" />
                      <Skeleton className="h-5 w-8" />
                    </div>

                    <Skeleton className="h-5 w-16" />
                  </div>
                ))
            : data?.slice(0, 10).map((entry, index) => (
                
              ))} */}
        </div>
      </div>

      <div className="flex h-full flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <p className="text-text-secondary">Funding Rates History (USD):</p>

          <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
            <SelectTrigger size={isDesktop ? "default" : "sm"} className="lg:w-[120px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isSeriesLoading ? (
          <div className="grid place-content-center">
            <Loader />
          </div>
        ) : (
          <FundingRateChart data={seriesData} tokenPriceSeries={tokenPriceTimeSeries} />
        )}
      </div>
    </>
  )
}

export default FundingRates
