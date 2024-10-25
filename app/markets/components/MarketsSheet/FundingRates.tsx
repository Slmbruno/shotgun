"use client"

import React, { useMemo, useState } from "react"
import { chunk } from "lodash" // Lodash for chunking arrays

import useTokenPriceTimeSeriesQuery from "~/app/open-interest/hooks/useTokenPriceTimeSeriesQuery"
import { Image } from "../../../../components/ui"
import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../../components/ui/Carousel"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/Select"
import { ProtocolKeys, PROTOCOLS } from "../../../../constants/protocols"
import { useIsDesktop } from "../../../../hooks"
import { AggregationType, Tier, tierLabelMap } from "../../../../types"
import { cn } from "../../../../utils"
import { formatPercentage } from "../../../../utils/format"
import { mapSeriesData } from "../../../../utils/timeSeries"
import FundingRateChart from "../../../funding-rate/components/FundingRateChart"
import {
  useFRTimeSeriesByProtocolQuery,
  useFRTimeSeriesByTokenQuery,
} from "../../../funding-rate/hooks"
import Loading from "../../../loading"
import { useFundingRateByTokensAndProtocols } from "../../hooks"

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

  const frTimeSeriesByProtocolQuery = useFRTimeSeriesByProtocolQuery({
    tier,
    protocols,
    token: tokens[0],
  })
  const frTimeSeriesByTokenQuery = useFRTimeSeriesByTokenQuery({
    tier,
    tokens,
    protocol: protocols[0],
  })

  const { data: seriesData, isSeriesLoading } = useMemo(() => {
    const dataSelected =
      aggregateBy === "PROTOCOL" ? frTimeSeriesByProtocolQuery : frTimeSeriesByTokenQuery

    if (!dataSelected.data)
      return {
        data: [],
      }

    return {
      data: dataSelected.data.map((entry) => ({
        name: entry.name,
        series: mapSeriesData(Object.entries(entry?.data?.timeseries || {})),
      })),
      isSeriesLoading:
        aggregateBy === "PROTOCOL"
          ? frTimeSeriesByProtocolQuery.isLoading
          : frTimeSeriesByTokenQuery.isLoading,
    }
  }, [aggregateBy, frTimeSeriesByProtocolQuery, frTimeSeriesByTokenQuery])

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery({ token: tokens[0], tier })

  const tokenPriceTimeSeries = useMemo(() => {
    return {
      series: mapSeriesData(Object.entries(tokenPriceTimeSeriesQuery.data?.timeseries || {})),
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
            {chunk(data || [], ITEMS_PER_SLIDE).map((chunkedData, chunkIndex) => (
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
            <Loading />
          </div>
        ) : (
          <FundingRateChart data={seriesData} tokenPriceSeries={tokenPriceTimeSeries} />
        )}
      </div>
    </>
  )
}

export default FundingRates
