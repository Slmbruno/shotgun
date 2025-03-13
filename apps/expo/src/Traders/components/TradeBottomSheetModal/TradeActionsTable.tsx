import React, { useMemo, useState } from "react"
import { ScrollView, useWindowDimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { FlashList } from "@shopify/flash-list"

import { useTradeActionsQuery } from "@shotgun/hooks/perps"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { Text } from "~/components/ui/text"

import { Trade } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"
import ActionsCell from "./ActionsCell"
import TimeCell from "./TimeCell"

const PAGE_SIZE = 10
const MIN_COLUMN_WIDTHS = [80, 80, 80]

interface Props {
  trade: Trade
}

const TradeActionsTable = ({ trade }: Props) => {
  const [page] = useState(0)
  const { data: tableData } = useTradeActionsQuery(perpsApiBaseUrl, {
    id: trade.id,
    limit: PAGE_SIZE,
    offset: PAGE_SIZE * page,
  })

  const data = useMemo(() => {
    return tableData?.response.sort((a, b) => b.block_time - a.block_time) ?? []
  }, [tableData])

  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()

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
              <Text className="text-white">Time</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[1] }}>
              <Text className="text-white">Action</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[2] }}>
              <Text className="text-right text-white">Coll. Delta</Text>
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
            renderItem={({ item: tradeAction }) => {
              return (
                <TableRow className={cn("active:bg-secondary items-center")}>
                  <TableCell style={{ width: columnWidths[0] }}>
                    <TimeCell action={tradeAction} />
                  </TableCell>
                  <TableCell style={{ width: columnWidths[1] }}>
                    <ActionsCell action={tradeAction} />
                  </TableCell>
                  <TableCell style={{ width: columnWidths[2] }}>
                    <Text>{formatAmount(tradeAction.collateral_delta, { signal: true })}</Text>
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

export default TradeActionsTable
