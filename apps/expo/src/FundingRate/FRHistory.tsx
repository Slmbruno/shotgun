import React, { useState } from "react"
import { Text, View } from "react-native"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"

import { Tier, tierLabelMap } from "@shotgun/types"

const FRHistory = () => {
  const [tier, setTier] = useState<Tier>(Tier.MONTH)

  // const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery({ token, tier })

  // const frTimeSeriesQuery = useFRTimeSeriesByProtocolQuery({ tier, token, protocols })

  // const seriesData = useMemo(() => {
  //   const filteredData = frTimeSeriesQuery.data.filter(
  //     (entry) => Object.keys(entry.data?.timeseries ?? {}).length > 0
  //   )

  //   return filteredData.map((entry) => ({
  //     name: entry.name,
  //     series: mapSeriesData(entry.data?.timeseries ?? {}),
  //   }))
  // }, [frTimeSeriesQuery.data])

  // const tokenPriceTimeSeries = useMemo(() => {
  //   return {
  //     data: mapSeriesData(tokenPriceTimeSeriesQuery.data?.timeseries ?? {}),
  //     name: token + " Price",
  //   }
  // }, [tokenPriceTimeSeriesQuery, token])

  return (
    <View className="flex-row gap-6">
      <View className="flex-col gap-4 rounded-2xl border-border-background p-4">
        <View className="w-full flex-row items-center justify-between">
          <Text className="text-base text-white">Funding Rate History</Text>

          <Select
            defaultValue={{ value: tier, label: tier }}
            onValueChange={(val) => setTier(val?.value as Tier)}
          >
            <SelectTrigger className="justify-end">
              <SelectValue className="text-white" placeholder="Select a tier" />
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

        <View className="h-[360px]">
          {/* {frTimeSeriesQuery.isLoading ? (
          <View className="grid place-content-center">
            <Loader />
          </View>
        ) : (
          <FundingRateChart data={seriesData} tokenPriceSeries={tokenPriceTimeSeries} />
        )} */}
        </View>
      </View>
    </View>
  )
}

export default FRHistory
