import { useMemo } from "react"
import { View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import { useTraderInsightsQuery } from "@shotgun/hooks/perps"

import { Text } from "~/components/ui/text"
import FiltersBottomSheet from "~/Traders/components/FiltersBottomSheet"
import TradersComparison from "~/Traders/components/TradersComparison"

import { Tier } from "@shotgun/types"
import { formatPercentage } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"

const Insights = () => {
  const { data } = useTraderInsightsQuery(perpsApiBaseUrl, {
    tier: Tier.ALL_TIME,
    filters: [],
    protocols: [],
  })

  const headerHeight = useHeaderHeight()

  const { bullOrders, bearOrders, bullSentiment, shortSentiment, longVolume, shortVolume } =
    useMemo(() => {
      let bullOrders = 0
      let bearOrders = 0
      let shortVolume = 0
      let longVolume = 0

      data?.global_stats.forEach((entry) => {
        shortVolume += entry.short_total_volume
        longVolume += entry.long_total_volume
        bullOrders += entry.long_total_count
        bearOrders += entry.short_total_count
      })

      const totalOrders = bullOrders + bearOrders

      return {
        bullSentiment: (bullOrders / totalOrders) * 100,
        shortSentiment: (bearOrders / totalOrders) * 100,
        shortVolume,
        longVolume,
        bullOrders,
        bearOrders,
      }
    }, [data?.global_stats])

  return (
    <View className="h-full bg-background" style={{ paddingTop: headerHeight }}>
      <View className="flex-row justify-end">
        <FiltersBottomSheet />
      </View>

      <View>
        <View className="flex-row items-center justify-between border-t border-border-background p-4">
          <View className="w-full gap-2">
            <View className="flex-row justify-between">
              <Text className="flex-row items-center gap-2 whitespace-nowrap font-bold text-[#60CA8B]">
                BULLS <Text>{formatPercentage(bullSentiment, { decimals: 0 })}</Text>
              </Text>
              <Text className="flex-row items-center gap-2 whitespace-nowrap font-bold text-[#E34F52]">
                <Text>{formatPercentage(shortSentiment, { decimals: 0 })}</Text> BEARS
              </Text>
            </View>

            <View className="h-2 w-full flex-row gap-1 rounded-sm bg-[#E34F52]">
              <View
                className="h-full rounded-sm bg-[#60CA8B]"
                style={{ width: `${bullSentiment}%` }}
              />
            </View>

            <View className="flex-row justify-between">
              <Text className="flex-row items-center gap-1 text-[#777E8C]">
                {bullOrders} Open Orders
              </Text>
              <Text className="flex-row items-center gap-1 text-[#777E8C]">
                {bearOrders} Open Orders
              </Text>
            </View>
          </View>
        </View>

        <TradersComparison
          data={data?.avg_stats}
          header={false}
          longVolume={longVolume}
          shortVolume={shortVolume}
        />
      </View>
    </View>
  )
}

export default Insights
