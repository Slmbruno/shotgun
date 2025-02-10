import React, { useState } from "react"
import { ScrollView, View } from "react-native"
import { Image } from "expo-image"
import { Link } from "expo-router"
import { ArrowUpRight } from "lucide-react-native"

import { useCurrencyFormatter } from "@shotgun/hooks"

import LiquidationBar from "~/components/LiquidationBar"
import { Text } from "~/components/ui/text"

import { Trade, TradeStatus } from "@shotgun/types"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

import MainTab from "../MainTab"
import TradeActionsTable from "./TradeActionsTable"

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <View className="flex-row items-center justify-between py-2">{children}</View>
)

const tabs = ["Trade Details", "Trade History"] as const
type Tab = (typeof tabs)[number]

type Props = {
  trade: Trade
}

const TradeTabs = ({ trade }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("Trade Details")
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <View className="flex-1">
      <MainTab
        activeTab={activeTab}
        className="px-4"
        onChange={setActiveTab}
        tabs={tabs.map((tab) => ({
          value: tab,
          label: tab,
        }))}
      />

      {activeTab === "Trade History" ? (
        <TradeActionsTable trade={trade} />
      ) : (
        <ScrollView className="px-4 py-2">
          <Wrapper>
            <Text className="text-[#ABAEB9]">Current Price ({trade.index_token.denom})</Text>
            <View className="flex-row gap-1">
              <Text
                className={cn(
                  "mr-1",
                  trade.index_token.price_24h_change > 0 ? "text-[#60CA8B]" : "text-[#E9595C]"
                )}
              >
                {"(" + formatPercentage(trade.index_token.price_24h_change) + ")"}
              </Text>
              <Text>{formatCurrency(trade.index_token.price)}</Text>
            </View>
          </Wrapper>

          {trade.status === TradeStatus.OPEN && (
            <Wrapper>
              <Text className="whitespace-nowrap text-[#ABAEB9]">Liquidation Price</Text>
              <View className="flex-row items-center gap-1">
                <LiquidationBar data={trade} />
                {/* <Separator orientation="vertical" /> */}
                <Text>{formatCurrency(trade.liquidation_price)}</Text>
              </View>
            </Wrapper>
          )}
          <Wrapper>
            <Text className="text-[#ABAEB9]">Entry Price</Text>
            {/* <Text>{formatCurrency(trade.actions[0]?.price, { precision: 2 })}</Text> */}
          </Wrapper>
          <Wrapper>
            <Text className="text-[#ABAEB9]">Average Price</Text>
            <Text>{formatCurrency(trade.average_price, { precision: 2 })}</Text>
          </Wrapper>

          {/* <Separator className="my-1.5" /> */}

          <Wrapper>
            <Text className="text-[#ABAEB9]">Total Size</Text>
            <Text>{formatCurrency(trade.size)}</Text>
          </Wrapper>
          <Wrapper>
            <Text className="text-[#ABAEB9]">Leverage</Text>
            <Text>{formatAmount(trade.leverage)}x</Text>
          </Wrapper>
          <Wrapper>
            <Text className="text-[#ABAEB9]">Collateral</Text>
            <Text>{formatCurrency(trade.collateral)}</Text>
          </Wrapper>
          <Wrapper>
            <Text className="text-[#ABAEB9]">Fees</Text>
            <Text className="text-[#E9595C]">{formatCurrency(trade.fee)}</Text>
          </Wrapper>

          {!!trade.funding && (
            <Wrapper>
              <Text className="text-[#ABAEB9]">Funding</Text>
              <Text className={cn(trade.funding > 0 ? "text-[#60CA8B]" : "text-[#E9595C]")}>
                {formatCurrency(trade.funding)}
              </Text>
            </Wrapper>
          )}

          {/* <Separator className="my-1.5" /> */}

          <Wrapper>
            <Text className="text-[#ABAEB9]">Duration</Text>
            <Text>{getTimeDifference(trade.open_block_time)}</Text>
          </Wrapper>
          <Wrapper>
            <Text className="text-[#ABAEB9]">Trader</Text>

            <Link
              href={`/(traders)/perps/(tabs)`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex-row items-center gap-1 lg:gap-2"
            >
              <Image
                alt=""
                // source={PROTOCOLS[trade.protocol].image}
                className="size-4 rounded-full border border-border"
              />
              <Text className="text-[#5689D6] underline">
                {formatAddress(trade.wallet_address)}
              </Text>
              <ArrowUpRight className="size-3 text-text-muted" />
            </Link>
          </Wrapper>
        </ScrollView>
      )}
    </View>
  )
}

export default TradeTabs
