import React, { useState } from "react"
import { ScrollView, TouchableOpacity, View } from "react-native"
import { Image } from "expo-image"
import { useHeaderHeight } from "@react-navigation/elements"
import { RouteProp, useRoute } from "@react-navigation/native"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import Cell from "~/components/Cell"
import CopyButton from "~/components/CopyButton"
import Identicon from "~/components/Identicon"
import { Button } from "~/components/ui/button"
import { Text } from "~/components/ui/text"
import Chart from "~/Traders/components/PolarChart"

import { ProtocolKeys } from "@shotgun/constants/protocols"
import { Tier } from "@shotgun/types"
import { cn, getEllapsedTime, getTimeDifference, getTraderTag } from "@shotgun/utils"
import { formatAddress, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import { Edit } from "~/lib/icons/Edit"

const blurhash =
  "|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj["

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <View className={cn("w-full rounded-xl bg-white/[0.02] px-4 py-3", className)}>{children}</View>
)

type RootStackParamList = {
  Trader: {
    traderAddress: string
  }
}

type DetailsScreenRouteProp = RouteProp<RootStackParamList, "Trader">

export const envEnabledProtocols = env.EXPO_PUBLIC_ENABLED_PROTOCOLS.split(",") as ProtocolKeys[]

const TraderPage = () => {
  const route = useRoute<DetailsScreenRouteProp>()

  const { traderAddress } = route.params
  const headerHeight = useHeaderHeight()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const [_, setProtocol] = useState<ProtocolKeys | null>(ProtocolKeys.GMX) //TODO
  const { formatCurrency } = useCurrencyFormatter()
  const aggregatedTierStatsQuery = useTierStatsQuery(traderAddress, null, Tier.ALL_TIME)
  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStatsQuery.data?.protocols.includes(entry)
  )

  const tierStatsQuery = useTierStatsQuery(traderAddress, ProtocolKeys.GMX, Tier.ALL_TIME)

  const tag = getTraderTag(aggregatedTierStatsQuery.data?.avg_volume ?? 0)

  return (
    <ScrollView style={{ marginTop: headerHeight }} className="h-full bg-background p-3">
      <View className="mb-4 flex-row justify-between">
        <View className="flex-row items-center gap-3 truncate">
          <Identicon string={traderAddress} size={24} />

          <View className="flex items-center gap-2 truncate">
            {/* <p className="truncate text-base">{favoriteUser?.user_name}</Text> */}
            <Text>{formatAddress(traderAddress)}</Text>
          </View>

          {aggregatedTierStatsQuery.isLoading ? <></> : <Text>{tag}</Text>}

          <View className="mr-1 h-4 w-px bg-border-secondary" />

          <CopyButton text={traderAddress} />

          {/* <FavoritesButton
                size={16}
                traderAddress={traderAddress}
                name={favoriteUser?.user_name}
              />
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <button onClick={() => copyClipboard(window.location.href)}>
                    <Share2 size={16} className="stroke-white/30 " />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <Text>Share</Text>
                </TooltipContent>
              </Tooltip> */}

          <TouchableOpacity>
            <Edit size={16} className="stroke-white/30" />
          </TouchableOpacity>

          <View className="relative items-center">
            {availableProtocols.map((entry, index) => (
              <TouchableOpacity
                key={index}
                className="flex-1 justify-center"
                disabled={availableProtocols.length === 1}
                onPress={() => setProtocol((prev) => (prev !== entry ? entry : null))}
              >
                <Image
                  alt=""
                  // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-assignment
                  source={require("~/../assets/images/protocols/GMX_V1-logo.png")}
                  placeholder={{ blurhash }}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 9999,
                    flexShrink: 0,
                    backgroundColor: "black",
                  }}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="flex items-center gap-4">
          {/* <CopyTradeSheet data={aggregatedTierStatsQuery.data}> */}
          <Button size="sm">
            <Text className="text-white">Copy</Text>
          </Button>
        </View>
      </View>

      {lastSeen[traderAddress] && (
        <Text className="text-nowrap text-text-muted">
          Last seen {getEllapsedTime(lastSeen[traderAddress])}
        </Text>
      )}
      <View className="gap-2">
        <View className="flex-row flex-wrap gap-2">
          <Wrapper className="flex-1 flex-row items-center justify-between gap-1">
            <View className="gap-1">
              <Cell className="!font-bold" value={tierStatsQuery.data?.pnl} />
              <Text className="text-[#ABAEB9]">Realized PnL</Text>
            </View>

            <View className="grid h-10 w-1/4 place-content-center">
              {/* <LineChart data={timeSeriesData} axes={false} zoom={false} /> */}
            </View>
          </Wrapper>

          <Wrapper className="flex-1 space-y-1">
            <Cell percentage className="font-bold" value={tierStatsQuery.data?.roi} />
            <Text className="text-[#ABAEB9]">Realized ROI</Text>
          </Wrapper>
        </View>

        <View className="flex-row flex-wrap gap-2">
          <Wrapper className="flex-1 space-y-1">
            <Cell
              percentage
              className="font-bold"
              value={
                tierStatsQuery.data?.wins && tierStatsQuery.data.trade_count
                  ? (tierStatsQuery.data.wins / tierStatsQuery.data.trade_count) * 100
                  : null
              }
            />
            <Text className="text-[#ABAEB9]">Win Rate</Text>
          </Wrapper>
          <Wrapper className="flex-1 space-y-1">
            <Text className="font-bold">
              {tierStatsQuery.data?.trade_count ? (
                tierStatsQuery.data.trade_count
              ) : (
                <Text className="text-text-muted">--/--</Text>
              )}
            </Text>
            <Text className="text-[#ABAEB9]">Total Orders</Text>
          </Wrapper>
        </View>

        <Wrapper className="relative col-span-2 row-span-3 flex flex-col">
          <Text>Rank Stats</Text>
          <Chart /* protocol={protocol} traderAddress={traderAddress} */ />
        </Wrapper>

        <Wrapper className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2">
          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="whitespace-nowrap text-[#ABAEB9]">Last Trade</Text>

            {tierStatsQuery.data?.first_open_trade ? (
              <Text>{getTimeDifference(tierStatsQuery.data.last_closed_trade)}</Text>
            ) : (
              <Text className="text-text-muted">--/--</Text>
            )}
          </View>
          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Avg. Leverage</Text>

            <Text>{tierStatsQuery.data?.avg_leverage}x</Text>
          </View>
          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Avg. Volume</Text>

            <Text>
              {formatCurrency(tierStatsQuery.data?.avg_volume ?? null, { abbreviate: true })}
            </Text>
          </View>
          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Runtime</Text>

            <Text>
              {tierStatsQuery.data?.first_open_trade ? (
                getTimeDifference(tierStatsQuery.data.first_open_trade)
              ) : (
                <Text className="text-text-muted">--/--</Text>
              )}
            </Text>
          </View>
          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Profit Rate</Text>

            <Text>{formatPercentage(tierStatsQuery.data?.profit_rate)}</Text>
          </View>
          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Followers</Text>

            <Text>{tierStatsQuery.data?.number_followers}</Text>
          </View>
        </Wrapper>
      </View>
    </ScrollView>
  )
}

export default TraderPage
