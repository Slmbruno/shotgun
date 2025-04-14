import React, { useMemo } from "react"
import { ScrollView, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { FlashList } from "@shopify/flash-list"
import { Clock } from "lucide-react-native"

import Cell from "~/components/Cell"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { Text } from "~/components/ui/text"

import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import data from "./mockdata.json"

const MIN_COLUMN_WIDTHS = [80, 80, 80, 80, 80, 80, 80]

const TraderActivityTable = () => {
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()

  const columnWidths = useMemo(() => {
    return MIN_COLUMN_WIDTHS.map((minWidth) => {
      const evenWidth = width / MIN_COLUMN_WIDTHS.length
      return evenWidth > minWidth ? evenWidth : minWidth
    })
  }, [width])

  return (
    <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false}>
      <Table aria-labelledby="trader-open-orders-table" className="rounded-xl bg-white/[0.02]">
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: columnWidths[0] }}>
              <Clock />
            </TableHead>
            <TableHead style={{ width: columnWidths[1] }}>
              <Text className="text-white">Token</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[2] }}>
              <Text className="text-right text-white">Total USD</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[3] }}>
              <Text className="text-right text-white">Token Amount</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[4] }}>
              <Text className="text-right text-white">Price</Text>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          <FlashList
            data={data}
            estimatedItemSize={45}
            contentContainerStyle={{
              paddingBottom: insets.bottom,
            }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item: spot }) => {
              return (
                <TableRow key={spot.address} className={cn("active:bg-secondary items-center")}>
                  <TableCell style={{ width: columnWidths[0] }}>
                    <Text>1D</Text>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[1] }}>
                    <Text
                      className={cn(
                        "w-full rounded-full px-1.5 py-0.5 text-center font-bold",
                        spot.buy_orders > spot.sell_orders
                          ? "bg-[#60CA8B]/10 text-[#60CA8B]"
                          : "bg-[#E9595C]/10 text-[#E9595C]"
                      )}
                    >
                      {spot.buy_orders > spot.sell_orders ? "BUY" : "SELL"}
                    </Text>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[2] }}>
                    <View className="flex-row items-center gap-2">
                      <Image
                        alt=""
                        // source={spot.image}
                        className="border-border size-8 rounded-full border"
                      />
                      <Text className="font-bold">{spot.name}</Text>
                    </View>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[3] }}>
                    <Cell
                      value={
                        spot.buy_orders > spot.sell_orders ? spot.buy_amount : spot.sell_amount
                      }
                      colorCoded={false}
                    />
                  </TableCell>
                  <TableCell style={{ width: columnWidths[4] }}>
                    <Text>{formatAmount(spot.holdings, { abbreviate: true })}</Text>
                  </TableCell>
                </TableRow>
              )
            }}
          />
        </TableBody>
      </Table>
    </ScrollView>
  )
}

export default TraderActivityTable
