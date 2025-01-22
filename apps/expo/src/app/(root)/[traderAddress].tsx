import React from "react"
import { TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { RouteProp, useRoute } from "@react-navigation/native"
import { Edit } from "lucide-react-native"

import useCurrencyFormatter from "~/hooks/useCurrencyFormatter"
import useTierStatsQuery from "~/hooks/useTierStatsQuery"

import Cell from "~/components/Cell"
import CopyButton from "~/components/CopyButton"
import Identicon from "~/components/Identicon"
import { Button } from "~/components/ui/button"
import { Text } from "~/components/ui/text"

import { ProtocolKeys } from "@shotgun/constants/protocols"
import { Tier } from "@shotgun/types"
import { getEllapsedTime, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatPercentage } from "@shotgun/utils/format"

import { cn } from "~/lib/utils"
import useAccountStore from "~/stores/useAccountStore"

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

const TraderPage = () => {
  const route = useRoute<DetailsScreenRouteProp>()
  const { traderAddress } = route.params

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const { formatCurrency } = useCurrencyFormatter()

  const tierStatsQuery = useTierStatsQuery(traderAddress, ProtocolKeys.GMX_V2, Tier.ALL_TIME)

  return (
    <SafeAreaView className="h-full bg-background">
      <View className="mb-4 flex-row justify-between gap-20">
        <View className="flex-row items-center gap-3 truncate">
          <Identicon string={traderAddress} size={24} />

          <View className="flex items-center gap-2 truncate">
            {/* <p className="truncate text-base">{favoriteUser?.user_name}</Text> */}
            <Text>({formatAddress(traderAddress)})</Text>
          </View>

          {/*  {aggregatedTierStatsQuery.isLoading ? (
                <Skeleton className="flex size-4 rounded-full" />
              ) : ( */}
          {/* {getTraderTag(aggregatedTierStatsQuery.data?.avg_volume || 0)} */}
          <View className="mr-1 h-4 w-px bg-border-secondary" />
          <CopyButton text={traderAddress} />
          {/*
              <FavoritesButton
                size={16}
                traderAddress={traderAddress}
                name={favoriteUser?.user_name}
              />
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <button onClick={() => copyClipboard(window.location.href)}>
                    <Share2 size={16} className="stroke-white/30 group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <Text>Share</Text>
                </TooltipContent>
              </Tooltip> */}
          <TouchableOpacity>
            <Edit size={16} className="stroke-white/30 group-hover:stroke-text" />
          </TouchableOpacity>
          {/* <View className="relative flex items-center">
                {availableProtocols.map((entry, index) => (
                  <button
                    key={index}
                    className="size-6 cursor-pointer disabled:pointer-events-none"
                    disabled={availableProtocols.length === 1}
                    onClick={() => setProtocol((prev) => (prev !== entry ? entry : null))}
                  >
                    <Image
                      key={index}
                      alt="icon"
                      width={28}
                      height={28}
                      src={PROTOCOLS[entry].image}
                      className={cn(
                        'size-6 shrink-0 rounded-full bg-black transition-all hover:scale-110',
                        protocol === entry ? 'border-primary' : 'border-border',
                        { '-ml-2': index > 0 }
                      )}
                    />
                  </button>
                ))}
              </View> */}
        </View>

        <View className="flex items-center gap-4">
          {/* <QuickCopySheet data={aggregatedTierStatsQuery.data}> */}
          <Button>
            <Text>COPY TRADER</Text>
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
          {/* <StatsCarousel protocol={protocol} traderAddress={traderAddress} /> */}
          <></>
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

      {/* <MainTab
            role="trader-tab"
            className="mb-3 ml-4 w-fit"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          /> */}

      {/* <View className="flex min-h-0 flex-1 gap-6">{renderContent()}</View> */}
    </SafeAreaView>
  )
}

export default TraderPage
