import React, { useState } from "react"
import { ScrollView, TouchableOpacity, View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"
import { FlashList } from "@shopify/flash-list"

import { useTradersQuery } from "@shotgun/hooks/perps"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Skeleton } from "~/components/ui/skeleton"
import { Text } from "~/components/ui/text"
import FiltersBottomSheet from "~/Traders/components/FiltersBottomSheet"
import SortBottomSheet from "~/Traders/components/SortBottomSheet"
import TraderInsightsBottomSheet from "~/Traders/components/TraderInsightsBottomSheet"

import { SortDir, Tier } from "@shotgun/types"

import { perpsApiBaseUrl } from "~/constants"
import TraderCard from "~/Traders/Perps/TraderCard"

export const sortByArray = ["roi", "pnl", "trade_count", "win_rate"] as const
export type PerpsSortType = (typeof sortByArray)[number]

enum labelMap {
  "discovery" = "Perps Discovery",
  "favorites" = "Perps Favorites",
}

const Perps = () => {
  const [page] = useState(0)
  const [tier] = useState(Tier.ALL_TIME)
  const [sortDir] = useState(SortDir.DESC)
  const [sortBy, setSortBy] = useState<PerpsSortType>("pnl")
  const [tab, setTab] = useState<"discovery" | "favorites">("discovery")

  const headerHeight = useHeaderHeight()

  const { data, isLoading } = useTradersQuery(perpsApiBaseUrl, {
    tier,
    page,
    sortBy,
    sortDir,
    protocols: [],
    traderAddresses: [],
    limit: 20,
    offset: 0,
    hasOpenTrade: false,
    filters: {},
  })

  return (
    <View className="bg-background h-full flex-1" style={{ paddingTop: headerHeight }}>
      <View className="sticky top-0 flex-row justify-end">
        <View className="border-border-background w-full flex-row items-center justify-between border-b p-2 lg:p-0">
          <Select
            defaultValue={{ value: tab, label: labelMap[tab] }}
            onValueChange={(val) => val && setTab(val.value as "discovery" | "favorites")}
          >
            <SelectTrigger className="border-none">
              <SelectValue className="text-white" placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="discovery" label={labelMap.discovery} />
              <SelectItem value="favorites" label={labelMap.favorites} />
            </SelectContent>
          </Select>

          <View className="flex-row gap-2">
            <TraderInsightsBottomSheet />
            <SortBottomSheet sortBy={sortBy} onPress={setSortBy} />
            {tab === "favorites" ? <>{/* <FavoritesSheet /> */}</> : <FiltersBottomSheet />}
          </View>
        </View>
      </View>

      <ScrollView className="bg-background relative h-full flex-1">
        {isLoading ? (
          <FlashList
            data={[0, 1, 2, 3, 4, 5, 6, 7]}
            className="flex-1 gap-2"
            showsVerticalScrollIndicator={false}
            keyExtractor={(item) => item.toString()}
            renderItem={() => <Skeleton className="h-20 w-full bg-white/5" />}
            ItemSeparatorComponent={() => <View className="h-px w-full bg-white/10" />}
            estimatedItemSize={80}
          />
        ) : (
          data && (
            <FlashList
              data={data.response}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item) => item.wallet_address}
              ListEmptyComponent={() => <Text>No traders found</Text>}
              renderItem={({ item }) => <TraderCard data={item} />}
              ItemSeparatorComponent={() => <View className="h-px w-full bg-white/10" />}
              estimatedItemSize={100} //necessary to achieve optimal performance.
              ListFooterComponent={() => (
                <View className="flex-row justify-between">
                  {page > 0 && (
                    <TouchableOpacity onPress={() => {}}>
                      <Text>Previous</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => {}}>
                    <Text>Next</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )
        )}
      </ScrollView>
    </View>
  )
}

export default Perps
