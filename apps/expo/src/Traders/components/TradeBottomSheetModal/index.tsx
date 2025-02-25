import React, { forwardRef, useCallback } from "react"
import { View } from "react-native"
import { Image } from "expo-image"
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet"

import { Text } from "~/components/ui/text"

import { Trade, TradeStatus } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import TradeTabs from "./TradeTabs"
import TradeTimeSeries from "./TradeTimeSeries"

type Props = {
  ref: React.RefObject<BottomSheetModal>
  trade: Trade | null
}

const TradeBottomSheetModal = forwardRef<BottomSheetModal, Props>(({ trade }, ref) => {
  const handleSheetChanges = useCallback((index: number) => {
    console.log("handleSheetChanges", index)
  }, [])

  if (!trade) return null

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={["70%"]}
      enableDynamicSizing={false}
      // handleStyle={{ backgroundColor: "#181A27" }}
      // handleIndicatorStyle={{ backgroundColor: "#ffffff" }}
      // backgroundStyle={{ backgroundColor: "#0f1321" }}
      onChange={handleSheetChanges}
    >
      <BottomSheetView className="flex-1">
        <View className="size-full">
          <Text className="p-4">Trade Details</Text>

          <View className="flex-row items-center justify-between border-y border-border-background px-4 py-2">
            <View className="flex-row items-center gap-[10px] text-base">
              <Text
                className={cn("font-bold", trade.is_long ? "text-[#60CA8B]" : "text-[#E9595C]")}
              >
                {trade.is_long ? "LONG" : "SHORT"}
              </Text>

              {/* <Separator orientation="vertical" className="h-2" /> */}

              <View className="flex-row items-center gap-2">
                <Image
                  alt=""
                  className="size-4 rounded-full border border-border"
                  //   source={trade.index_token.image ?? ""}
                />
                <Text className="font-bold">{trade.index_token.denom}</Text>
              </View>
            </View>

            <View className="flex-row items-center gap-1.5">
              <Text className="text-[#777E8C]">Status</Text>
              <View
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  trade.status === TradeStatus.OPEN
                    ? "bg-[#60CA8B]"
                    : trade.status === TradeStatus.LIQUIDATED
                      ? "bg-[#E9595C]"
                      : "bg-muted-foreground"
                )}
              />
              <Text
                className={cn(
                  "text-xs",
                  trade.status === TradeStatus.OPEN
                    ? "text-[#60CA8B]"
                    : trade.status === TradeStatus.LIQUIDATED
                      ? "text-[#E9595C]"
                      : "text-muted-foreground"
                )}
              >
                {trade.status === TradeStatus.OPEN
                  ? "OPEN"
                  : trade.status === TradeStatus.CLOSE
                    ? "CLOSED"
                    : "LIQUIDATED"}
              </Text>
            </View>
          </View>

          <TradeTimeSeries trade={trade} />

          <TradeTabs trade={trade} />
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  )
})

export default TradeBottomSheetModal
