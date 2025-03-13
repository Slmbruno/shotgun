import { useState } from "react"
import { ScrollView, TouchableOpacity, View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"
import { FlashList } from "@shopify/flash-list"
import { Check, SortDesc } from "lucide-react-native"

import { useTradersQuery } from "@shotgun/hooks/perps"

import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { Skeleton } from "~/components/ui/skeleton"
import { Text } from "~/components/ui/text"
import FiltersBottomSheet from "~/Traders/components/FiltersBottomSheet"

import { SortDir, statsKeysLabelMap, Tier, TierStatsKeys } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import TraderCard from "~/Traders/Perps/TraderCard"

export const sortByArray = ["roi", "pnl", "trade_count", "win_rate"] as const
type SortType = (typeof sortByArray)[number]

const Perps = () => {
  const [page] = useState(0)
  const [tier] = useState(Tier.ALL_TIME)
  const [sortDir] = useState(SortDir.DESC)
  const [sortBy, setSortBy] = useState<SortType>("pnl")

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

      <View className="flex-1 px-3">
        {isLoading ? (
          <FlashList
            data={[0, 1, 2, 3, 4, 5, 6, 7]}
            className="gap-2"
            showsVerticalScrollIndicator={false}
            keyExtractor={(item) => item.toString()}
            renderItem={() => <Skeleton className="h-20 w-full bg-white/5" />}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            estimatedItemSize={80}
          />
        ) : (
          data && (
            <FlashList
              data={data.response}
              className="gap-2"
              showsVerticalScrollIndicator={false}
              keyExtractor={(item) => item.wallet_address}
              ListEmptyComponent={() => <Text>No traders found</Text>}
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
          )
        )}
      </View>
    </ScrollView>
  )
}

export default Perps
