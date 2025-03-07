import { Pressable, View } from "react-native"
import { Link } from "expo-router"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Text } from "~/components/ui/text"
import UserAvatar from "~/components/UserAvatar"

import type { TraderStats } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

type Props = {
  data: TraderStats
}

const TraderCard = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  // const seenTraders = useAccountStore((s) => s.seenTraders)
  // const { markAsSeen } = useAccountStore((s) => s.actions)

  return (
    <Link href={`/(traders)/perps/${data.wallet_address}/stats`} asChild>
      <Pressable
      // onPress={() => markAsSeen(data.wallet_address)}
      // className={cn("flex-1 rounded-lg", {
      //   "opacity-60": seenTraders.has(data.wallet_address),
      // })}
      >
        <View className="relative flex-row items-center justify-between bg-white/5 px-3 py-2">
          <View className="flex-row items-center gap-2">
            <UserAvatar address={data.wallet_address} hasOpenTrade={data.has_open_trade} />

            <Text className="text-[#5689D6] underline">{formatAddress(data.wallet_address)}</Text>
          </View>

          <View className="flex-row items-center gap-2">
            <Text className="text-muted-foreground">
              Last Trade {getTimeDifference(data.last_closed_trade)}
            </Text>
            {/* <Separator orientation="vertical" /> */}
            {/* <FavoritesButton traderAddress={data.wallet_address} /> */}
          </View>
        </View>

        <View className="flex-row gap-3 bg-white/[0.02] p-3">
          <View className="flex-1 gap-0.5">
            <Text className="text-text-secondary">PnL</Text>
            <Text>{formatCurrency(data.pnl, { abbreviate: true })}</Text>
          </View>

          <View className="flex-1 gap-0.5">
            <Text className="text-text-secondary">ROI</Text>
            <Text>{formatPercentage(data.roi)}</Text>
          </View>

          <View className="flex-1 gap-0.5">
            <Text className="text-text-secondary">TRADES</Text>
            <Text>
              {formatAmount(data.trade_count, {
                abbreviate: true,
                precision: 1,
              })}
            </Text>
          </View>

          <View className="flex-1 gap-0.5">
            <Text className="text-text-secondary">WIN RATE</Text>
            <Text>{formatPercentage(data.win_rate)}</Text>
          </View>
        </View>
      </Pressable>
    </Link>
  )
}

export default TraderCard
