import { useState } from "react"
import { ScrollView, TouchableOpacity, View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"
import { FlashList } from "@shopify/flash-list"
import { SortDesc } from "lucide-react-native"

import { useSpotStatsQuery } from "@shotgun/hooks/spots"

import { Text } from "~/components/ui/text"
import FiltersBottomSheet from "~/Traders/components/FiltersBottomSheet"

import { SortDir, Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { useSpotsStore } from "@shotgun/zustand"

import { spotApiBaseUrl } from "~/constants"
import SpotCard from "~/Traders/Spots/SpotCard"

const PAGE_SIZE = 20
const Spots = () => {
  const [page] = useState(0)

  const headerHeight = useHeaderHeight()

  const filters = useSpotsStore((s) => s.filters)

  const { data } = useSpotStatsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    limit: PAGE_SIZE,
    offset: PAGE_SIZE * page,
    sortBy: "pnl",
    tier: Tier.WEEK,
    sortDir: SortDir.DESC,
    filters: Object.values(filters).filter((filter) => filter.isActive),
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

      <FlashList
        data={data?.response}
        className="flex-1 gap-2 px-3"
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.wallet_address}
        renderItem={({ item }) => <SpotCard data={item} />}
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
    </ScrollView>
  )
}

export default Spots
