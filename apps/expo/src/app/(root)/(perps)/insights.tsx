import { useMemo } from "react"
import { TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Filter, SortDesc } from "lucide-react-native"

import { useTraderInsightsQuery } from "@shotgun/hooks/perps"

import Header from "~/components/Header"
import { Text } from "~/components/ui/text"
import TradersComparison from "~/Traders/components/TradersComparison"

import { Tier } from "@shotgun/types"
import { formatPercentage } from "@shotgun/utils/format"

const Insights = () => {
  const { data } = useTraderInsightsQuery(Tier.ALL_TIME, [], [])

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
    <SafeAreaView className="h-full bg-background">
      <Header />

      <View className="mb-3 flex-row justify-end">
        <TouchableOpacity className="p-4">
          <SortDesc color="white" />
        </TouchableOpacity>

        <TouchableOpacity className="p-4">
          <Filter />
        </TouchableOpacity>
      </View>

      <View className="relative h-full">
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
    </SafeAreaView>
  )
}

export default Insights
