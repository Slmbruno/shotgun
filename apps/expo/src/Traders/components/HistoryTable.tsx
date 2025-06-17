import React, { useMemo } from "react"
import { ScrollView, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { FlashList } from "@shopify/flash-list"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"

import Cell from "~/components/Cell"
import EntryCell from "~/components/EntryCell"
import LiquidationBar from "~/components/LiquidationBar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { Text } from "~/components/ui/text"

import { SortDir, TradeStatus } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn, getTimeDifference } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { Clock } from "~/lib/icons/Clock"
import { Skull } from "~/lib/icons/Skull"

const MIN_COLUMN_WIDTHS = [30, 80, 160, 80, 80, 80]
interface Props {
  address: string
}
const HistoryTable = ({ address }: Props) => {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const { formatCurrency } = useCurrencyFormatter()

  const { data: tableData } = useTraderTradesQuery(perpsApiBaseUrl, {
    address,
    protocol: PerpsProtocolKeys.GMX,
    isOpen: false,
    sortDir: SortDir.DESC,
    limit: 20,
    offset: 0,
  })

  const data = useMemo(() => {
    return tableData?.response.filter((e) => e.status === TradeStatus.CLOSE) ?? []
  }, [tableData])

  const columnWidths = useMemo(() => {
    return MIN_COLUMN_WIDTHS.map((minWidth) => {
      const evenWidth = width / MIN_COLUMN_WIDTHS.length
      return evenWidth > minWidth ? evenWidth : minWidth
    })
  }, [width])

  return (
    <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false}>
      <Table aria-labelledby="trader-orders-history-table" className="rounded-xl bg-white/[0.02]">
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: columnWidths[0] }}>
              <Clock size={12} className="shrink-0" />
            </TableHead>
            <TableHead style={{ width: columnWidths[1] }}>
              <Text className="text-white">Type</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[2] }}>
              <Text className="text-white">Entry</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[3] }}>
              <Text className="text-right text-white">Size</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[4] }}>
              <Text className="text-right text-white">Avg. Price</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[5] }}>
              <Text className="text-right text-white">PnL</Text>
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
            renderItem={({ item: trade }) => {
              return (
                <TableRow className={cn("active:bg-secondary items-center")}>
                  <TableCell style={{ width: columnWidths[0] }}>
                    <Text className="text-text-secondary">
                      {getTimeDifference(trade.open_block_time ?? 0)}
                    </Text>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[1] }}>
                    <Text
                      className={cn(
                        "w-full rounded-full px-1.5 py-0.5 text-center font-bold",
                        trade.is_long
                          ? "bg-[#60CA8B]/10 text-[#60CA8B]"
                          : "bg-[#E9595C]/10 text-[#E9595C]"
                      )}
                    >
                      {trade.is_long ? "LONG" : "SHORT"}
                    </Text>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[2] }}>
                    <EntryCell data={trade} />
                  </TableCell>

                  <TableCell style={{ width: columnWidths[3] }}>
                    <View className="flex-row items-center justify-end gap-1">
                      <Text>{formatCurrency(trade.size, { abbreviate: true })}</Text>

                      <View className="bg-background-surface3 mx-1.5 h-2 w-px" />

                      {trade.leverage && (
                        <>
                          <Text>{trade.leverage.toFixed(1)}x</Text>
                          <View className="bg-background-surface3 mx-1.5 h-2 w-px" />
                        </>
                      )}

                      <LiquidationBar data={trade} />
                    </View>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[4] }}>
                    <Cell value={trade.average_price} colorCoded={false} className="text-right" />
                  </TableCell>

                  <TableCell style={{ width: columnWidths[5] }}>
                    <View className="flex-row items-center justify-end gap-1">
                      {trade.status === TradeStatus.LIQUIDATED && (
                        <Skull className="size-2 stroke-[#E57070]" />
                      )}
                      <Cell value={trade.realised_pnl} className="text-right" />
                    </View>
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

export default HistoryTable
