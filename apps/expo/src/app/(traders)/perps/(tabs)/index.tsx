import { useState } from "react"
import { ScrollView, TouchableOpacity, View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"
import { FlashList } from "@shopify/flash-list"
import { SortDesc } from "lucide-react-native"

import { useTradersQuery } from "@shotgun/hooks/perps"

import { Text } from "~/components/ui/text"
import FiltersBottomSheet from "~/Traders/components/FiltersBottomSheet"

import { SortDir, Tier } from "@shotgun/types"

import { apiBaseUrl } from "~/constants"
import TraderCard from "~/Traders/Perps/TraderCard"

const Perps = () => {
  const [page] = useState(0)

  const headerHeight = useHeaderHeight()

  const { data } = useTradersQuery(apiBaseUrl, {
    tier: Tier.ALL_TIME,
    page,
    sortBy: "pnl",
    sortDir: SortDir.DESC,
    protocols: [],
    traderAddresses: [],
    limit: 20,
    offset: 0,
    hasOpenTrade: false,
    filters: [],
  })

  return (
    <ScrollView
      className="h-full bg-background"
      contentContainerStyle={{ paddingTop: headerHeight, paddingBottom: 100 }}
    >
      <View className="mb-3 flex-row justify-end">
        <TouchableOpacity className="p-4">
          <SortDesc color="white" />
        </TouchableOpacity>

        <FiltersBottomSheet />
      </View>

      <View className="flex-1 px-3">
        {data && (
          <FlashList
            data={data.response}
            className="gap-2"
            showsVerticalScrollIndicator={false}
            keyExtractor={(item) => item.wallet_address}
            renderItem={({ item }) => <TraderCard data={item} />}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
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
        )}
      </View>
    </ScrollView>
  )
}

export default Perps
