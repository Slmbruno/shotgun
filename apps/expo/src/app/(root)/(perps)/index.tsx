import { useState } from "react"
import { TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { FlashList } from "@shopify/flash-list"
import { Filter, SortDesc } from "lucide-react-native"

import { useTradersQuery } from "@shotgun/hooks/perps"

import Header from "~/components/Header"
import { Text } from "~/components/ui/text"
import TraderCard from "~/Traders/components/TraderCard"

import { SortDir, Tier } from "@shotgun/types"

// type RootStackParamList = {
//   Traders: {
//     tier?: string;
//     activeTab?: string;
//     openOrders?: boolean;
//     protocols?: string[];
//     pageSize?: number;
//     sortBy?: string;
//     sortDir?: string;
//   };
// };

const Traders = () => {
  const [page] = useState(0)

  const { data } = useTradersQuery({
    tier: Tier.ALL_TIME,
    page,
    sortBy: "pnl",
    sortDir: SortDir.DESC,
    protocols: [],
    traderAddresses: [],
    limit: 20,
    offset: 20,
    hasOpenTrade: false,
    filters: [],
  })

  return (
    <SafeAreaView className="h-full bg-background">
      <Header />

      <View className="mb-3 flex-row justify-end">
        <TouchableOpacity className="p-4">
          <SortDesc color="white" />
        </TouchableOpacity>

        <TouchableOpacity className="p-4">
          <Filter />
        </TouchableOpacity>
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
    </SafeAreaView>
  )
}

export default Traders
