"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import usePerpTraderParams from "../../_hooks/usePerpTraderParams"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"
import { PerpsSortType } from "~/app/(traders)/perps/_hooks/usePerpsQueryState"
import { useColumnVisibility } from "~/hooks"

import { columns } from "~/app/(_qa-testing)/orders/_components/OrdersTable/columns"
import PerpsTradeDetailsSheet from "~/app/(traders)/perps/_components/PerpsTradeDetailsSheet"
import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { SortDir, Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"

interface Props {
  address: string
}

const OrdersHistoryTable = ({ address }: Props) => {
  const { protocol } = useParams<{ protocol: PerpsProtocolKeys }>()

  const [{ closedTradeId, page, pageSize, sortBy, sortDir }, setParams] = usePerpTraderParams()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const isDesktop = useIsDesktop()

  const isHyperLiquid = useMemo(() => protocol === PerpsProtocolKeys.HYPERLIQUID, [protocol])

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: false,
        leverage: false,
        "Paid Fees": false,
        PnL: true,
        "Unr. PnL": false,
        "Liq. Price": false,
        Protocol: isDesktop,
        size: isDesktop,
        average_price: isDesktop,
        Fills: isHyperLiquid && env.NEXT_PUBLIC_DEV_ENV === "true",
      }),
      [isDesktop, isHyperLiquid]
    )
  )

  const { data: perpsData, isLoading: isPerpsLoading } = useTraderTradesQuery(
    perpsApiBaseUrl,
    {
      address,
      protocol,
      isOpen: false,
      limit: pageSize,
      offset: page * pageSize,
      sortDir,
    },
    { enabled: !isHyperLiquid }
  )

  const { data: hyperLiquidData, isLoading: isHyperLiquidLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    address as `0x${string}`,
    protocol
  )

  const tableData = useMemo(() => {
    if (isHyperLiquid) {
      return {
        response: hyperLiquidData?.trades.closed ?? [],
        total: hyperLiquidData?.trades.closed.length ?? 0,
      }
    }

    return perpsData
  }, [hyperLiquidData, isHyperLiquid, perpsData])

  const isLoading = useMemo(
    () => (isHyperLiquid ? isHyperLiquidLoading : isPerpsLoading),
    [isHyperLiquid, isHyperLiquidLoading, isPerpsLoading]
  )

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as Trade[]
    }

    return tableData?.response ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(() => {
    return isLoading
      ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
      : columns
  }, [isLoading])

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  // Automatically open the trade details sheet if closedTradeId is in the URL
  useEffect(() => {
    if (!closedTradeId || !tableData) return

    const trade = tableData.response.find((trade) => trade.id === closedTradeId)

    if (trade) {
      setSelectedTrade(trade)
      setIsDialogOpen(true)
    }
  }, [closedTradeId, tableData])

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    trade: Trade
  ) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
    await setParams({ closedTradeId: trade.id })
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ closedTradeId: null })
  }

  const onHeaderClick = async (headerName: string) => {
    let newSortDir = SortDir.DESC

    if (sortBy === headerName) {
      if (sortDir === SortDir.ASC) {
        newSortDir = SortDir.DESC
      }

      if (sortDir === SortDir.DESC) {
        newSortDir = SortDir.ASC
      }
    }

    await setParams({ page: 0, sortBy: headerName as PerpsSortType, sortDir: newSortDir })
  }

  return (
    <>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  sortBy={sortBy}
                  sortDir={sortDir}
                  onSortClick={() => onHeaderClick(header.id)}
                  className={cn({
                    "flex-1": header.id === "Asset" || header.id === "Type" || header.id === "Date",
                    "flex-[3]":
                      header.id !== "Asset" && header.id !== "Type" && header.id !== "Date",
                    ["justify-end"]:
                      header.id === "Entry Price" ||
                      header.id === "Unr. PnL" ||
                      header.id === "PnL" ||
                      header.id === "Fills",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn({
                      "flex-1":
                        cell.column.id === "Asset" ||
                        cell.column.id === "Type" ||
                        cell.column.id === "Date",
                      "flex-[3]":
                        cell.column.id !== "Asset" &&
                        cell.column.id !== "Type" &&
                        cell.column.id !== "Date",
                      ["justify-end"]:
                        cell.column.id === "Entry Price" ||
                        cell.column.id === "Unr. PnL" ||
                        cell.column.id === "Fills" ||
                        cell.column.id === "PnL",
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columnsData.length} />
          )}
        </TableBody>
      </Table>

      {!isHyperLiquid && (
        <TableFooter
          page={page}
          pageSize={pageSize}
          isLoading={isLoading}
          total={tableData?.total}
          hasData={Boolean(tableData)}
          setParams={setParams}
          showPageSize={isDesktop}
          pageCap={isDesktop ? 3 : 1}
          label="Orders"
        />
      )}

      {selectedTrade && (
        <PerpsTradeDetailsSheet
          key={selectedTrade.id}
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
        />
      )}
    </>
  )
}

export default OrdersHistoryTable
