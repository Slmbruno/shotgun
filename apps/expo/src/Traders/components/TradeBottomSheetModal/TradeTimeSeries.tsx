import React, { useMemo } from "react"
import { ActivityIndicator, View } from "react-native"
import { LineChart } from "react-native-gifted-charts"

import { useTradeTimeSeries } from "@shotgun/hooks/perps"

import { Text } from "~/components/ui/text"

import { Trade, TradeStatus } from "@shotgun/types"
import { TimeSeriesEvents, TimeSeriesMap } from "@shotgun/types/timeSeries"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  trade: Trade
}

const TradeTimeSeries = ({ trade }: Props) => {
  const { data, isLoading } = useTradeTimeSeries(perpsApiBaseUrl, {
    tradeId: trade.id,
    noisy: true,
    protocol: trade.protocol,
  })

  const { timeSeriesData } = useMemo(() => {
    if (isLoading || !data)
      return {
        timeSeriesData: [],
        eventsData: [],
      }

    const mapSeriesData = (data: Record<string, { pnl: number; roi: number }>): TimeSeriesMap => {
      const timeSeriesData = Object.entries(data).map((entry) => ({
        x: new Date(Number(entry[0]) * 1000).getTime(),
        y: entry[1].pnl,
        value: entry[1].roi,
      }))

      return [{ data: timeSeriesData }]
    }

    const mapEventData = (events: TimeSeriesEvents) =>
      Object.entries(events).map(([timestamp, entry]) => ({
        x: timestamp,
        y: data.timeseries[timestamp]?.pnl ?? 0,
        stats: entry,
      }))

    return {
      timeSeriesData: mapSeriesData(data.timeseries),
      eventsData: mapEventData(data.events),
    }
  }, [data, isLoading])

  // const { maxValue, minValue, defaultColor } = useSeriesMinMax(data)

  const { waitTimeInMinutes, hasEnoughData } = useMemo(() => {
    let hasEnoughData = true
    let waitTimeInMinutes = 0

    if (timeSeriesData.length === 0) {
      return { hasEnoughData, waitTimeInMinutes }
    }

    const datapoints = timeSeriesData[0]?.data ?? []

    if (datapoints.length < 3) {
      hasEnoughData = false

      // Calculate the wait time if the timeseries has less than 3 datapoints
      const remainingDataPoints = 3 - datapoints.length
      waitTimeInMinutes = remainingDataPoints * 5
    }

    if (trade.status !== TradeStatus.OPEN) {
      hasEnoughData = true
    }

    return {
      hasEnoughData,
      waitTimeInMinutes,
    }
  }, [timeSeriesData, trade.status])

  return (
    <View>
      <View>
        <Text className="mb-1">
          Trade {trade.status === TradeStatus.OPEN ? "Unrealised PnL" : "PnL"}
        </Text>

        <View className="flex-row items-end gap-2 font-bold">
          <Text id="label1"></Text>
          <Text id="label2"></Text>
        </View>
      </View>

      {!hasEnoughData ? (
        <View className="grid h-full place-content-center">
          <Text className="text-muted-foreground text-center">
            Trade timeseries will be available in {waitTimeInMinutes} minutes
          </Text>
        </View>
      ) : isLoading ? (
        <View className="h-full items-center">
          <ActivityIndicator size="large" color="#5C7CED" />
        </View>
      ) : (
        <LineChart
          isAnimated
          areaChart
          data={[{ value: 15 }, { value: 30 }, { value: 26 }, { value: 40 }]} //TODO
          startFillColor="rgb(46, 217, 255)"
          startOpacity={0.8}
          endFillColor="rgb(203, 241, 250)"
          endOpacity={0.3}
          color="#0BA5A4"
          rulesColor="gray"
          yAxisColor="#FFFFFF1A"
          xAxisColor="#FFFFFF1A"
          yAxisTextStyle={{ color: "#ABAEB9" }}
        />
      )}
    </View>
  )
}

export default TradeTimeSeries
