import { Pressable, View } from "react-native"
import { Link } from "expo-router"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetSeenWalletsQuery } from "@shotgun/hooks/account"

import CopyButton from "~/components/CopyButton"
import { Text } from "~/components/ui/text"
import UserAvatar from "~/components/UserAvatar"

import type { TraderStats } from "@shotgun/types"
import { cn, getPerpsTag, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  data: TraderStats
}

const TraderCard = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const seenTraders = useGetSeenWalletsQuery(perpsApiBaseUrl)

  return (
    <Link href={`/(traders)/perps/${data.wallet_address}/stats`} asChild>
      <Pressable className="flex-row">
        <View className="flex-1 px-2 py-2.5">
          <View className="flex-row items-center gap-2">
            <UserAvatar
              size={12}
              address={data.wallet_address}
              hasOpenTrade={data.has_open_trade}
            />

            <View className="flex-row items-center gap-1">
              <Text
                className={cn({
                  "text-muted-foreground": seenTraders.data?.wallets.includes(data.wallet_address),
                })}
              >
                {formatAddress(data.wallet_address, 2)}
              </Text>
              <Text className="text-xs">{getPerpsTag(data.avg_volume)}</Text>
              <CopyButton text={data.wallet_address} size={12} />
            </View>
          </View>

          <Text className="text-muted-foreground">
            Traded {getTimeDifference(data.first_open_trade)} ago
          </Text>
        </View>

        <View className="flex-[1.25] px-2 py-2.5">
          <View className="flex-row gap-1">
            <Text className="text-muted-foreground">AVG. VOL</Text>
            <Text>{formatAmount(data.avg_volume, { abbreviate: true, precision: 1 })}</Text>
          </View>

          <View className="flex-row items-center gap-1">
            <Text className="text-muted-foreground">WINRATE</Text>

            <Text>{formatPercentage(data.win_rate, { decimals: 0 })}</Text>
            <Text className="text-xs text-muted-foreground">
              {data.wins}/{data.losses}
            </Text>
          </View>
        </View>

        <View className="flex-1 px-2 py-2.5">
          <View className="flex-row gap-1">
            <Text className="text-muted-foreground">ROI</Text>
            <Text>{formatPercentage(data.roi)}</Text>
          </View>

          <View className="flex-row gap-1">
            <Text className="text-muted-foreground">PnL</Text>
            <Text>{formatCurrency(data.pnl, { abbreviate: true })}</Text>
          </View>
        </View>
      </Pressable>
    </Link>
  )
}

export default TraderCard
