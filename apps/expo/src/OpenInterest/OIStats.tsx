import React, { useState } from "react"
import { View } from "react-native"
import { Image } from "expo-image"
import { UseQueryResult } from "@tanstack/react-query"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useOIRankingQuery } from "@shotgun/hooks/open-interest"

import TabButton from "~/components/TabButton"
import { Skeleton } from "~/components/ui/skeleton"
import { Text } from "~/components/ui/text"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { OIRanking, Side } from "@shotgun/types/open-interest"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  denom: string
  protocols: PerpsProtocolKeys[]
}

const OIStats = ({ denom, protocols }: Props) => {
  const [exchange, setExchange] = useState(ExchangeType.BOTH)

  const queryArgs = { exchange, protocols, denom, side: "BOTH" as Side }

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

  return (
    <View>
      <Text className="mt-5 mb-3 px-4 text-lg font-semibold">Stats</Text>

      <View className="mb-6 flex-row items-center justify-between px-4 py-3">
        <View className="flex-row items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              secondary
              key={index}
              active={exchange === tab}
              onPress={() => setExchange(tab)}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </View>

        {/* <Combobox /> */}
      </View>

      <View className="gap-8 px-4">
        <View className="flex-row gap-8">
          <StatsCard title="Highest OI" query={highestOIQuery} />
          <StatsCard title="Lowest OI" query={lowestOIQuery} />
        </View>
        <View className="flex-row gap-8">
          <StatsCard title="Highest OI 24h %" query={highestOI24hQuery} percentage />
          <StatsCard title="Lowest OI 24h %" query={lowestOI24hQuery} percentage />
        </View>
      </View>

      {/* <Carousel
        opts={{ loop: true }}
        // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
        className="h-[220px] w-full sm:h-[310px] md:w-1/4"
      >
        <CarouselContent className="h-full min-h-0 flex-1 pb-10">
          <CarouselItem className="basis-1/2 ">
            <StatsCard title="Highest OI" query={highestOIQuery} />
          </CarouselItem>
          <CarouselItem className="basis-1/2 ">
            <StatsCard title="Lowest OI" query={lowestOIQuery} />
          </CarouselItem>
          <CarouselItem className="basis-1/2 ">
            <StatsCard title="Highest OI 24h %" query={highestOI24hQuery} percentage />
          </CarouselItem>
          <CarouselItem className="basis-1/2 ">
            <StatsCard title="Lowest OI 24h %" query={lowestOI24hQuery} percentage />
          </CarouselItem>
        </CarouselContent>

        <div className="absolute bottom-0 flex w-full min-w-0 flex-1 items-center justify-between px-4">
          <CarouselPrevious />
          <CarouselDotButtons />
          <CarouselNext />
        </div>
      </Carousel> */}
    </View>
  )
}

export default OIStats

function StatsCard({
  title,
  query,
  percentage = false,
}: {
  title: string
  query: UseQueryResult<OIRanking, Error>
  percentage?: boolean
}) {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <View className="border-border-background flex-1 rounded-lg">
      <Text className="mb-4 whitespace-nowrap">{title}</Text>

      <View className="h-[100px] gap-3">
        {query.isLoading
          ? Array(4)
              .fill({})
              .map((_, index) => (
                <View key={index} className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Skeleton className="border-border-secondary size-4 rounded-full border" />
                    <Skeleton className="h-5 w-20" />
                  </View>

                  <Skeleton className="h-5 w-20" />
                </View>
              ))
          : Object.entries(query.data ?? {})
              .slice(0, 4)
              .map(([protocol, entry]) => {
                const value = percentage ? entry.change_24h : entry.value

                return (
                  <View key={protocol} className="flex-row items-center justify-between text-xs">
                    <View className="flex-row items-center gap-2">
                      <Image
                        alt=""
                        source={PERPS_PROTOCOLS[protocol as PerpsProtocolKeys].image}
                        className="border-border-secondary size-4 rounded-full border"
                      />
                      <Text className="text-text-secondary">
                        {PERPS_PROTOCOLS[protocol as PerpsProtocolKeys].name}
                      </Text>
                    </View>

                    <Text
                      className={cn({
                        "text-muted-foreground": value === null,
                        "text-[#80C69A]": value && value > 0,
                        "text-[#E57070]": value && value < 0,
                      })}
                    >
                      {percentage
                        ? formatPercentage(value)
                        : formatCurrency(value, { abbreviate: true })}
                    </Text>
                  </View>
                )
              })}
      </View>
    </View>
  )
}
