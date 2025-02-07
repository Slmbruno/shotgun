import React, { useState } from "react"
import { View } from "react-native"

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

import { apiBaseUrl } from "~/constants"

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
          //   <OIChart data={seriesData} tokenPriceSeries={tokenPriceTimeSeries} />
          <></>
        )}
      </View>
    </View>
  )
}

export default OIChart
