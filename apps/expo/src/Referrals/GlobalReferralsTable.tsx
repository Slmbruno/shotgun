"use client"

import React, { useMemo, useState } from "react"
import { ScrollView, useWindowDimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { FlashList } from "@shopify/flash-list"

import { useGlobalLeaderboardQuery } from "@shotgun/hooks/referrals"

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
import { ReferralsSorting } from "@shotgun/types/referrals"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"

const PAGE_SIZE = 20
const MIN_COLUMN_WIDTHS = [120, 120, 120, 120, 120, 120]

const GlobalReferralsTable = () => {
  const [page] = useState(0)
  const [pageSize] = useState(PAGE_SIZE)
  const [sortDir] = useState(SortDir.DESC)
  const [sortBy] = useState<ReferralsSorting>("total_orders")

  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()

  const { data: tableData } = useGlobalLeaderboardQuery(perpsApiBaseUrl, {
    sortBy,
    sortDir,
    limit: pageSize,
    offset: pageSize * page,
  })

  const data = useMemo(() => tableData?.response ?? [], [tableData])

  const columnWidths = useMemo(() => {
    return MIN_COLUMN_WIDTHS.map((minWidth) => {
      const evenWidth = width / MIN_COLUMN_WIDTHS.length

      return evenWidth > minWidth ? evenWidth : minWidth
    })
  }, [width])

  return (
    <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false}>
      <Table aria-labelledby="funding-rate-heatmap-table" className="rounded-xl bg-white/[0.02]">
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: columnWidths[0] }}>
              <Text>#</Text>
            </TableHead>

            <TableHead style={{ width: columnWidths[1] }}>
              <Text>Address</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[2] }}>
              <Text>Users Registered</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[3] }}>
              <Text>Total Orders</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[4] }}>
              <Text>Volume</Text>
            </TableHead>
            <TableHead style={{ width: columnWidths[5] }}>
              <Text>Earnings</Text>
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
            renderItem={({ item, index }) => {
              return (
                <TableRow className={cn("active:bg-secondary items-center")}>
                  <TableCell style={{ width: columnWidths[0] }} className="!p-0">
                    <Text className="text-muted-foreground">{index}</Text>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[1] }}>
                    <Text className="text-[#5689D6] underline">
                      {formatAddress(item.wallet_address, 2)}
                    </Text>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[2] }}>
                    <Text>{item.total_users}</Text>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[3] }}>
                    <Text>{item.total_orders}</Text>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[4] }}>
                    <Text>{formatAmount(item.total_volume, { abbreviate: true })}</Text>
                    <Text className="block text-text-secondary lg:hidden">
                      {item.total_orders} Orders
                    </Text>
                  </TableCell>

                  <TableCell style={{ width: columnWidths[3] }}>
                    <Text>
                      {formatAmount(item.total_points, { decimals: 0, abbreviate: true })}
                    </Text>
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

export default GlobalReferralsTable
