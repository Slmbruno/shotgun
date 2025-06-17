import React, { useMemo, useState } from "react"
import { ActivityIndicator, View } from "react-native"
import { BarChart, lineDataItem, stackDataItem } from "react-native-gifted-charts"

import { useTokenPriceTimeSeriesQuery } from "@shotgun/hooks"
import { useFRTimeSeriesByProtocolQuery } from "@shotgun/hooks/funding-rate"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Text } from "~/components/ui/text"

import { Tier, tierLabelMap } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { TimeSeriesResponse } from "@shotgun/types/timeSeries"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  token: string
  protocols: PerpsProtocolKeys[]
}

const FRChart = ({ token, protocols }: Props) => {
  const [tier, setTier] = useState(Tier.MONTH)

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery(perpsApiBaseUrl, { token, tier })
  const timeSeriesQuery = useFRTimeSeriesByProtocolQuery(perpsApiBaseUrl, {
    tier,
    token,
    protocols,
  })

  const stackData = useMemo<stackDataItem[]>(() => {
    const stackData: Record<string, stackDataItem> = {}

    timeSeriesQuery.data.forEach(({ data }) => {
      const timeseries: TimeSeriesResponse = data?.timeseries ?? {}

      Object.entries(timeseries).forEach(([timestamp, value]) => {
        if (!stackData[timestamp]) {
          stackData[timestamp] = {
            stacks: [],
            label: new Date(Number(timestamp) * 1000).toLocaleDateString(),
          }
        }

        const val = Number(value)

        stackData[timestamp].stacks.push({
          value: val,
          color: val > 0 ? "#99B78E" : "#E57070",
        })
      })
    })

    return Object.values(stackData)
  }, [timeSeriesQuery.data])

  const lineData = useMemo<lineDataItem[]>(() => {
    const data = tokenPriceTimeSeriesQuery.data?.timeseries ?? {}

    return Object.entries(data).map(([timestamp, value]) => ({
      x: new Date(Number(timestamp) * 1000).getTime(),
      value: Number(value),
    }))
  }, [tokenPriceTimeSeriesQuery])

  const { maxValue, minValue } = useMemo(() => {
    let min = 0
    let max = 0

    stackData.forEach((entry) => {
      let stackMaxValue = 0
      let stackMinValue = 0

      entry.stacks.forEach((stack) => {
        if (stack.value < 0) stackMinValue += stack.value
        if (stack.value > 0) stackMaxValue += stack.value
      })

      if (stackMinValue < min) min = stackMinValue
      if (stackMaxValue > max) max = stackMaxValue
    })

    return { maxValue: max, minValue: min }
  }, [stackData])

  return (
    <View className="border-border-background rounded-2xl p-4">
      <View className="mb-4 flex-row items-center justify-between">
        <Text>Funding Rate History</Text>

        <Select
          defaultValue={{ value: tier, label: tier }}
          onValueChange={(val) => setTier(val?.value as Tier)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>

          <SelectContent>
            {Object.values(Tier).map((entry) => (
              <SelectItem key={entry} value={entry} label={entry}>
                <Text className="text-white">{tierLabelMap[entry]}</Text>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </View>

      <View className="h-80">
        {timeSeriesQuery.isLoading ? (
          <View className="grid place-content-center">
            <ActivityIndicator size="large" color="#5C7CED" />
          </View>
        ) : (
          <BarChart
            // barWidth={16}
            // width={250}
            // initialSpacing={10}
            // spacing={14}
            // barBorderRadius={4}
            // showGradient
            // yAxisThickness={0}

            //   While using negative values, you may need to pass these props-
            // mostNegativeValue
            // stepValue
            // stepHeight
            // height
            stackData={stackData}
            maxValue={maxValue}
            mostNegativeValue={minValue}
            xAxisType="solid"
            xAxisColor="#A9B0D1"
            yAxisTextStyle={{ color: "#A9B0D1" }}
            rotateLabel
            noOfSections={3}
            barWidth={8}
            xAxisLabelTextStyle={{ color: "#A9B0D1", textAlign: "center" }}
            showLine
            lineData={lineData}
            lineConfig={{
              color: "green",
              thickness: 3,
              curved: true,
              hideDataPoints: true,
              shiftY: 20,
              initialSpacing: -30,
            }}
          />
        )}
      </View>
    </View>
  )
}

export default FRChart
