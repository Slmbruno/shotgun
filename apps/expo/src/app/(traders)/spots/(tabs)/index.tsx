import { useState } from "react"
import { ScrollView, TouchableOpacity, View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"
import { FlashList } from "@shopify/flash-list"
import { Check, SortDesc } from "lucide-react-native"

import { useSpotStatsQuery } from "@shotgun/hooks/spots"

import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { Text } from "~/components/ui/text"
import FiltersBottomSheet from "~/Traders/components/FiltersBottomSheet"

import { SortDir, statsKeysLabelMap, Tier, TierStatsKeys } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { useSpotsStore } from "@shotgun/zustand"

import { spotApiBaseUrl } from "~/constants"
import SpotCard from "~/Traders/Spots/SpotCard"

export const sortByArray = ["roi", "pnl", "wins"] as const

type SortType = (typeof sortByArray)[number]

const PAGE_SIZE = 20

const Spots = () => {
  const [page] = useState(0)
  const [sortBy, setSortBy] = useState<SortType>("pnl")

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
        <Popover>
          <PopoverTrigger className="p-4">
            <SortDesc color="white" />
          </PopoverTrigger>

          <PopoverContent align="end">
            {sortByArray.map((entry) => (
              <TouchableOpacity
                key={entry}
                onPress={() => setSortBy(entry)}
                className={cn(
                  "relative w-full cursor-pointer select-none flex-row items-center rounded-lg py-1.5 pl-2 pr-8 text-xs outline-none focus:text-white data-[disabled]:pointer-events-none data-[disabled]:opacity-50 lg:text-sm"
                )}
              >
                <Text>Highest {statsKeysLabelMap[entry as TierStatsKeys]}</Text>
                <Text className="absolute right-2 flex size-3.5 items-center justify-center">
                  {sortBy === entry && <Check className="size-4 stroke-primary" />}
                </Text>
              </TouchableOpacity>
            ))}
          </PopoverContent>
        </Popover>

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
