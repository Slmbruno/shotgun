import React, { useMemo, useState } from "react"
import { View } from "react-native"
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
import { ProtocolKeys } from "@shotgun/types/protocols"
import { TimeSeriesResponse } from "@shotgun/types/timeSeries"

import { apiBaseUrl } from "~/constants"

export const COLORS = [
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
  protocols: ProtocolKeys[]
}

const OIChart = ({ token, protocols }: Props) => {
  const [tier, setTier] = useState(Tier.MONTH)

  const oiTimeSeriesQuery = useOITimeSeriesQueries(apiBaseUrl, {
    protocols,
    token,
    side: "BOTH",
    tier,
  })

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery(apiBaseUrl, { token, tier })

  // Map the timeseries data to the desired format for stacks
  function mapSeriesData(
    data: TimeSeriesResponse,
    color: string
  ): {
    value: number
    color: string
    borderRadius?: number
    marginBottom?: number
  }[] {
    return Object.entries(data).map(([_, value]) => ({
      value: value ? Number(value) : 0,
      color,
      borderRadius: 0,
    }))
  }

  const tokenPriceSeries = useMemo<lineDataItem[]>(() => {
    return Object.entries(tokenPriceTimeSeriesQuery.data?.timeseries ?? {}).map(
      ([timestamp, value]) => ({
        x: new Date(Number(timestamp) * 1000).getTime(),
        value: Number(value),
      })
    )
  }, [tokenPriceTimeSeriesQuery])

  // TODO
  const seriesData = useMemo<stackDataItem[]>(() => {
    const stackData: stackDataItem[] = []

    const filteredData = oiTimeSeriesQuery.data.filter(
      (entry) => Object.keys(entry?.data.data?.timeseries ?? {}).length > 0
    )

    filteredData.forEach((entry, index) => {
      const timeseries = entry?.data.data?.timeseries ?? {}

      stackData.push({
        stacks: mapSeriesData(timeseries, COLORS[index % COLORS.length]!),
        label: entry?.data.protocol ?? `Protocol ${index + 1}`,
      })
    })

    return stackData
  }, [oiTimeSeriesQuery.data])

  return (
    <View className="rounded-2xl border-border-background p-4">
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
        {oiTimeSeriesQuery.isLoading ? (
          <View className="grid place-content-center">{/* <Loader /> */}</View>
        ) : (
          <BarChart
            stackData={seriesData}
            // barWidth={16}
            // width={250}
            // initialSpacing={10}
            // spacing={14}
            // barBorderRadius={4}
            // showGradient
            // yAxisThickness={0}
            xAxisType={"dashed"}
            xAxisColor={"lightgray"}
            yAxisTextStyle={{ color: "lightgray" }}
            // stepValue={1000}
            rotateLabel
            // maxValue={6000}
            noOfSections={6}
            yAxisLabelTexts={["0", "1k", "2k", "3k", "4k", "5k", "6k"]}
            labelWidth={40}
            xAxisLabelTextStyle={{ color: "lightgray", textAlign: "center" }}
            showLine
            lineData={tokenPriceSeries}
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
