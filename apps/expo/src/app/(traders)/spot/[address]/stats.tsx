import React from "react"
import { ScrollView, TouchableOpacity, View } from "react-native"
import { Link } from "expo-router"
import { useHeaderHeight } from "@react-navigation/elements"
import { RouteProp, useRoute } from "@react-navigation/native"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useSpotAddressStatsQuery, useSpotUnrealizedStatsQuery } from "@shotgun/hooks/spot"

import Cell from "~/components/Cell"
import CopyButton from "~/components/CopyButton"
import Identicon from "~/components/Identicon"
import { Text } from "~/components/ui/text"

import { SpotTier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { cn, getSpotTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { spotApiBaseUrl } from "~/constants"
import { ChevronLeft } from "~/lib/icons/ChevronLeft"
import { Edit } from "~/lib/icons/Edit"

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <View className={cn("w-full rounded-xl bg-white/[0.02] px-4 py-3", className)}>{children}</View>
)

type RootStackParamList = {
  Trader: {
    address: string
  }
}

type DetailsScreenRouteProp = RouteProp<RootStackParamList, "Trader">

const SpotPage = () => {
  const route = useRoute<DetailsScreenRouteProp>()

  const { address } = route.params
  const headerHeight = useHeaderHeight()

  const { formatCurrency } = useCurrencyFormatter()

  const spotAddressStatsQuery = useSpotAddressStatsQuery(spotApiBaseUrl, {
    address,
    chain: ChainKeys.SOLANA,
    tier: SpotTier.WEEK,
  })

  const spotUnrealizedStatsQuery = useSpotUnrealizedStatsQuery(spotApiBaseUrl, {
    address,
    chain: ChainKeys.SOLANA,
    tier: SpotTier.WEEK,
  })

  const tag = getSpotTag(spotAddressStatsQuery.data?.avg_buy_amount ?? 0)

  return (
    <ScrollView style={{ marginTop: headerHeight }} className="bg-background h-full p-3">
      <View className="mb-4 flex-row items-center gap-3 truncate">
        <Link href="/(traders)/spot/(tabs)" replace>
          <ChevronLeft /> {/* //TODO */}
        </Link>

        <Identicon string={address} size={24} />

        <View className="flex items-center gap-2 truncate">
          {/* <p className="truncate text-base">{favoriteUser?.user_name}</Text> */}
          <Text>{formatAddress(address)}</Text>
        </View>

        {spotAddressStatsQuery.isLoading ? <></> : <Text>{tag}</Text>}

        <View className="bg-border-secondary mr-1 h-4 w-px" />

        <CopyButton text={address} />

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
      </View>

      <View className="gap-2">
        <View className="flex-row flex-wrap gap-2">
          <Wrapper className="flex-1 flex-row items-center justify-between gap-1">
            <View className="gap-1">
              <Cell className="font-bold" value={spotAddressStatsQuery.data?.pnl} />
              <Text className="text-[#ABAEB9]">Realized PnL</Text>
            </View>
          </Wrapper>
          <Wrapper className="flex-1 space-y-1">
            <Cell className="font-bold" value={spotUnrealizedStatsQuery.data?.unrealized_pnl} />
            <Text className="text-[#ABAEB9]">Unrealized PnL</Text>
          </Wrapper>
        </View>
        <View className="flex-row flex-wrap gap-2">
          <Wrapper className="flex-1 space-y-1">
            <Cell
              percentage
              className="font-bold"
              colorCoded={false}
              value={spotAddressStatsQuery.data?.roi}
            />
            <Text className="text-[#ABAEB9]">Real. ROI</Text>
          </Wrapper>
          <Wrapper className="flex-1 space-y-1">
            <Cell
              percentage
              colorCoded={false}
              className="font-bold"
              value={spotUnrealizedStatsQuery.data?.unrealized_roi}
            />
            <Text className="text-[#ABAEB9]">Unr. ROI</Text>
          </Wrapper>
        </View>

        <View className="flex-row flex-wrap gap-2">
          <Wrapper className="flex-1 space-y-1">
            <Cell percentage className="font-bold" value={spotAddressStatsQuery.data?.win_rate} />
            <Text className="text-[#ABAEB9]">Win Rate</Text>
          </Wrapper>

          <Wrapper className="flex-1 space-y-1">
            <Text className="font-bold">
              {Number(spotAddressStatsQuery.data?.total_trades)}{" "}
              <Text className="text-xs font-normal text-[#80C69A]">
                --/-- / <Text className="font-normal text-[#E57070]">--/--</Text>
              </Text>
            </Text>
            <Text className="text-[#ABAEB9]">Total Orders</Text>
          </Wrapper>
        </View>

        <Wrapper className="gap-x-6 gap-y-2">
          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="whitespace-nowrap text-[#ABAEB9]">Last Trade</Text>
            <Text></Text>
          </View>

          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Moonshots</Text>
            <Text>{spotUnrealizedStatsQuery.data?.moonshots}</Text>
          </View>

          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Avg. Order</Text>
            <Text>
              {formatCurrency(spotAddressStatsQuery.data?.avg_buy_amount ?? null, {
                abbreviate: true,
              })}
            </Text>
          </View>

          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Runtime</Text>
            <Text></Text>
          </View>

          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Profit Rate</Text>
            <Text></Text>
          </View>

          <View className="flex-row items-center justify-between gap-4 whitespace-nowrap">
            <Text className="text-[#ABAEB9]">Followers</Text>
            <Text></Text>
          </View>
        </Wrapper>
      </View>
    </ScrollView>
  )
}

export default SpotPage
