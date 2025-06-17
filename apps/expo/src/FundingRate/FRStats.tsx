import { useState } from "react"
import { View } from "react-native"
import { Image } from "expo-image"
import { UseQueryResult } from "@tanstack/react-query"

import { useFRRankingQuery } from "@shotgun/hooks/funding-rate"

import TabButton from "~/components/TabButton"
import { Skeleton } from "~/components/ui/skeleton"
import { Text } from "~/components/ui/text"

import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { FRRanking } from "@shotgun/types/funding-rate"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  denom: string
  protocols: PerpsProtocolKeys[]
}

const FRStats = ({ denom, protocols }: Props) => {
  const [exchange, setExchange] = useState<ExchangeType>(ExchangeType.BOTH)

  const highestFRQuery = useFRRankingQuery(perpsApiBaseUrl, {
    protocols,
    exchange,
    denom,
    ranking: "HIGHEST",
    limit: 5,
  })

  const lowestFRQuery = useFRRankingQuery(perpsApiBaseUrl, {
    protocols,
    exchange,
    denom,
    ranking: "LOWEST",
    limit: 5,
  })

  return (
    <View>
      <Text className="mt-5 mb-3 px-4 text-lg font-semibold">Funding Rate Stats</Text>

      <View className="flex-row items-center justify-between px-4">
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

      <View className="flex-row gap-4">
        <StatsCard title="Highest Funding Rate" query={highestFRQuery} />
        <StatsCard title="Lowest Funding Rate" query={lowestFRQuery} />
      </View>
    </View>
  )
}

export default FRStats

function StatsCard({
  title,
  query,
}: {
  title: string
  query: UseQueryResult<FRRanking, Error>
  isLoading?: boolean
}) {
  return (
    <View className="border-border-background flex-1 rounded-lg p-4">
      <Text className="mb-4 whitespace-nowrap">{title}</Text>

      <View className="h-[148px] gap-3">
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
          : Object.entries(query.data ?? {}).map(([protocol, value]) => (
              <View key={protocol} className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Image
                    alt=""
                    // source={PERPS_PROTOCOLS[protocol as PerpsProtocolKeys].image}
                    // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-assignment
                    source={require("~/../assets/images/protocols/GMX_V1-logo.png")}
                    style={{ width: 16, height: 16 }}
                    className="border-border-secondary rounded-full border"
                  />
                  <Text className="text-text-secondary">{protocol}</Text>
                </View>

                <Text
                  className={cn({
                    "text-muted-foreground": value === null,
                    "text-[#80C69A]": value && value > 0,
                    "text-[#E57070]": value && value < 0,
                  })}
                >
                  {formatPercentage(value, { decimals: 4 })}
                </Text>
              </View>
            ))}
      </View>
    </View>
  )
}
