import React, { useMemo, useState } from "react"
import { ActivityIndicator, View } from "react-native"
import { BarChart, lineDataItem, stackDataItem } from "react-native-gifted-charts"

import { useTokenPriceTimeSeriesQuery } from "@shotgun/hooks"
import { useOITimeSeriesQueries } from "@shotgun/hooks/open-interest"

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

import { perpsApiBaseUrl } from "~/constants"

const COLORS = [
  "#FAA0A0",
  "#FBACF7",
  "#D09DF8",
  "#B7ACFB",
  "#ACD0FB",
  "#82F4A9",
  "#DDFBAB",
  "#F9DA89",
  "#F9A489",
  "#E56060",
  "#EE8276",
  "#F281E3",
  "#D18CF4",
  "#AC96F6",
  "#8DB1F0",
  "#60E299",
  "#B6ED7C",
  "#E1C859",
  "#E99267",
  "#D66558",
]

type Props = {
  token: string
  protocols: PerpsProtocolKeys[]
}

const OIChart = ({ token, protocols }: Props) => {
  const [tier, setTier] = useState(Tier.MONTH)

  const timeSeriesQuery = useOITimeSeriesQueries(perpsApiBaseUrl, { protocols, token, tier })
  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery(perpsApiBaseUrl, { token, tier })

  const stackData = useMemo<stackDataItem[]>(() => {
    const stackData: Record<string, stackDataItem> = {}

    timeSeriesQuery.data.forEach((entry, index) => {
      const timeseries = entry?.data.data?.timeseries ?? {}

      Object.entries(timeseries).forEach(([timestamp, value]) => {
        if (!stackData[timestamp]) {
          stackData[timestamp] = {
            stacks: [],
            label: new Date(Number(timestamp) * 1000).toLocaleDateString(),
          }
        }

        stackData[timestamp].stacks.push({
          value: Number(value),
          color: COLORS[index % COLORS.length],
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

  return (
    <View className="border-border-background rounded-2xl p-4">
      <View className="mb-4 flex-row items-center justify-between">
        <Text>Exchange Futures Open Interest (USD)</Text>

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
                {tierLabelMap[entry]}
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
            // stepValue={1000}
            // maxValue={6000}
            stackData={stackData}
            xAxisType="dashed"
            xAxisColor="lightgray"
            yAxisTextStyle={{ color: "lightgray" }}
            rotateLabel
            barWidth={8}
            noOfSections={6}
            labelWidth={40}
            xAxisLabelTextStyle={{ color: "lightgray", textAlign: "center" }}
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

export default OIChart
