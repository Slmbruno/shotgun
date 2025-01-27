import { useState } from "react"
import { FlatList, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Filter, SortDesc } from "lucide-react-native"

import { useTradersQuery } from "@shotgun/hooks/perps"

import Header from "~/components/Header"
import TraderCard from "~/components/TraderCard"
import { Text } from "~/components/ui/text"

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

      {data && (
        <FlatList
          data={data.response}
          className="flex flex-col gap-2 px-4"
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item.wallet_address}
          renderItem={({ item }) => <TraderCard data={item} />}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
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
    </SafeAreaView>
  )
}

export default Traders
