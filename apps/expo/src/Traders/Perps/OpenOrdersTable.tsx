"use client"

import React, { useMemo, useRef, useState } from "react"
import { ScrollView, useWindowDimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { BottomSheetModal } from "@gorhom/bottom-sheet"
import { FlashList } from "@shopify/flash-list"

import { useTraderTradesQuery } from "@shotgun/hooks/perps"

import TradeBottomSheetModal from "../components/TradeBottomSheetModal"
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

import { SortDir, Trade, TradeStatus } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"

interface Props {
  address: string
}

const MIN_COLUMN_WIDTHS = [80, 80, 80, 80, 80, 80]

const OpenOrdersTable = ({ address }: Props) => {
  const { data: tableData, isLoading } = useTraderTradesQuery(perpsApiBaseUrl, {
    address,
    protocol: PerpsProtocolKeys.GMX,
    isOpen: true,
    sortDir: SortDir.DESC,
    limit: 20,
    offset: 0,
  })

  const sheetRef = useRef<BottomSheetModal>(null)
  const handlePresentModalPress = () => {
    sheetRef.current?.present()
  }

  const data = useMemo(() => {
    return tableData?.response.filter((e) => e.status === TradeStatus.OPEN) ?? []
  }, [tableData])

  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()

  const columnWidths = useMemo(() => {
    return MIN_COLUMN_WIDTHS.map((minWidth) => {
      const evenWidth = width / MIN_COLUMN_WIDTHS.length
      return evenWidth > minWidth ? evenWidth : minWidth
    })
  }, [width])

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  return (
    <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false}>
      <Table aria-labelledby="trader-open-orders-table" className="rounded-xl bg-white/[0.02]">
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: columnWidths[0] }}>
              <Text className="text-white">Type</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[1] }}>
              <Text className="text-white">Entry</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[2] }}>
              <Text className="text-right text-white">Size</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[3] }}>
              <Text className="text-right text-white">Lev.</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[4] }}>
              <Text className="text-right text-white">Health</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[5] }}>
              <Text className="text-right text-white">Unr. PnL</Text>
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
                <TableRow
                  onPress={() => {
                    if (isLoading) return

                    setSelectedTrade(trade)
                    handlePresentModalPress()
                  }}
                  key={trade.id}
                  className={cn("active:bg-secondary items-center")}
                >
                  <TableCell style={{ width: columnWidths[0] }}>
                    <Text
                      className={cn(
                        "rounded-full text-center font-bold",
                        trade.is_long
                          ? "bg-[#60CA8B]/10 text-[#60CA8B]"
                          : "bg-[#E9595C]/10 text-[#E9595C]"
                      )}
                    >
                      {trade.is_long ? "LONG" : "SHORT"}
                    </Text>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[1] }}>
                    <EntryCell data={trade} />
                  </TableCell>
                  <TableCell style={{ width: columnWidths[2] }}>
                    <Cell value={trade.size} colorCoded={false} className="text-right" />
                  </TableCell>
                  <TableCell style={{ width: columnWidths[3] }}>
                    <Text className="text-right">
                      {formatAmount(trade.leverage, { precision: 1 })}x
                    </Text>
                  </TableCell>
                  <TableCell style={{ width: columnWidths[4] }}>
                    <LiquidationBar data={trade} />
                  </TableCell>
                  <TableCell style={{ width: columnWidths[5] }}>
                    <Cell value={trade.unrealised_pnl} decimals={2} className="text-right" />
                  </TableCell>
                </TableRow>
              )
            }}
          />
        </TableBody>
      </Table>

      <TradeBottomSheetModal ref={sheetRef} trade={selectedTrade} />
    </ScrollView>
  )
}

export default OpenOrdersTable
