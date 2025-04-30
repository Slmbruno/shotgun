"use client"

import React, { useMemo, useRef, useState } from "react"
import { ScrollView, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { BottomSheetModal } from "@gorhom/bottom-sheet"
import { FlashList } from "@shopify/flash-list"

import { useSpotTokenActionsQuery } from "@shotgun/hooks/spot"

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

import { SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { spotApiBaseUrl } from "~/constants"

interface Props {
  address: string
}

const MIN_COLUMN_WIDTHS = [80, 80, 80, 80, 80, 80, 80]

const TokenPerformanceTable = ({ address }: Props) => {
  const [page] = useState(0)
  const [pageSize] = useState(5)

  const { data: tableData, isLoading } = useSpotTokenActionsQuery(spotApiBaseUrl, {
    address,
    limit: pageSize,
    offset: page * pageSize,
    sortBy: "realized_pnl",
    sortDir: SortDir.DESC,
  })

  const sheetRef = useRef<BottomSheetModal>(null)

  const handlePresentModalPress = () => {
    sheetRef.current?.present()
  }

  const data = useMemo(() => tableData?.response ?? [], [tableData])

  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()

  const columnWidths = useMemo(() => {
    return MIN_COLUMN_WIDTHS.map((minWidth) => {
      const evenWidth = width / MIN_COLUMN_WIDTHS.length
      return evenWidth > minWidth ? evenWidth : minWidth
    })
  }, [width])

  // const [selectedSpot, setSelectedSpot] = useState<TokenAction | null>(null)

  return (
    <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false}>
      <Table aria-labelledby="trader-open-orders-table" className="rounded-xl bg-white/[0.02]">
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: columnWidths[0] }}>
              <Text className="text-white">Token</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[1] }}>
              <Text className="text-white">Unr. PnL</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[2] }}>
              <Text className="text-right text-white">Real. Pnl</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[3] }}>
              <Text className="text-right text-white">Holdings</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[4] }}>
              <Text className="text-right text-white">Buy Avg.</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[5] }}>
              <Text className="text-right text-white">Sell Avg.</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[6] }}>
              <Text className="text-right text-white">30d Txs</Text>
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
                <TableRow
                  onPress={() => {
                    if (isLoading) return

                    // setSelectedSpot(spoXt)
                    handlePresentModalPress()
                  }}
                  key={spot.wallet_address}
                  className={cn("active:bg-secondary items-center")}
                >
                  <TableCell style={{ width: columnWidths[0] }}>
                    <View className="flex-row items-center gap-2">
                      <Image
                        alt=""
                        // src={spot.token.image}
                        className="border-border size-8 rounded-full border"
                      />
                      <View>
                        <Text className="font-bold">{spot.token.denom}</Text>
                        <Text className="text-[#C7CDDA]">{spot.token.chain}</Text>
                      </View>
                    </View>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[1] }}>
                    {spot.unrealized_pnl === 0 && spot.unrealized_roi === 0 ? (
                      <Text className="text-[#777E8C]">SELL ALL</Text>
                    ) : (
                      <View className="text-end">
                        <Cell value={spot.unrealized_pnl} decimals={2} />
                        <Cell value={spot.unrealized_roi} percentage className="text-xs" />
                      </View>
                    )}
                  </TableCell>
                  <TableCell style={{ width: columnWidths[2] }}>
                    {spot.realized_pnl === 0 && spot.realized_roi === 0 ? (
                      <Text className="text-[#777E8C]">HODL</Text>
                    ) : (
                      <View className="text-end">
                        <Cell value={spot.realized_pnl} decimals={2} />
                        <Cell value={spot.realized_roi} percentage className="text-xs" />
                      </View>
                    )}
                  </TableCell>
                  <TableCell style={{ width: columnWidths[3] }}>
                    <View className="text-end">
                      <Cell colorCoded={false} value={spot.holdings_in_usd} decimals={2} />
                      <Text className="text-muted-foreground">
                        {formatAmount(spot.holdings_amount, { abbreviate: true })}
                      </Text>
                    </View>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[4] }}>
                    <View className="text-end">
                      <Cell colorCoded={false} value={spot.avg_buy_amount} decimals={2} />
                      <Cell
                        colorCoded={false}
                        value={spot.avg_buy_price}
                        decimals={2}
                        className="text-muted-foreground"
                      />
                    </View>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[5] }}>
                    <View className="text-end">
                      <Cell colorCoded={false} value={spot.avg_sell_amount} decimals={2} />
                      <Cell
                        colorCoded={false}
                        value={spot.avg_sell_price}
                        decimals={2}
                        className="text-muted-foreground"
                      />
                    </View>
                  </TableCell>
                  <TableCell>
                    <View className="text-muted-foreground flex-row">
                      <Text className="text-[#80C69A]">
                        {formatAmount(spot.number_buys, { decimals: 0 })}
                      </Text>
                      <Text>/</Text>
                      <Text className="text-[#E57070]">
                        {formatAmount(spot.number_sells, { decimals: 0 })}
                      </Text>
                    </View>
                  </TableCell>
                </TableRow>
              )
            }}
          />
        </TableBody>
      </Table>

      {/* <TradeBottomSheetModal ref={sheetRef} spot={selectedSpot} /> */}
    </ScrollView>
  )
}

export default TokenPerformanceTable
