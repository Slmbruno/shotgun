"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import usePerpTraderParams from "../../_hooks/usePerpTraderParams"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useColumnVisibility } from "~/hooks"

import PerpsTradeDetailsSheet from "../../../_components/PerpsTradeDetailsSheet"
import { columns } from "~/app/(_qa-testing)/orders/_components/OrdersTable/columns"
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

import { SortDir, Trade, TradeStatus } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"

interface Props {
  address: string
}

const OrdersHistoryTable = ({ address }: Props) => {
  const [{ protocol, closedTradeId, page, pageSize }, setParams] = usePerpTraderParams()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: false,
        leverage: false,
        "Paid Fees": false,
        PnL: true,
        unrealised_pnl: false,
        "Liq. Price": false,
        Protocol: env.NEXT_PUBLIC_DEV_ENV === "true" && isDesktop,
        size: isDesktop,
        average_price: isDesktop,
      }),
      [isDesktop]
    )
  )

  const { data: tableData, isLoading } = useTraderTradesQuery(perpsApiBaseUrl, {
    address,
    protocol,
    isOpen: false,
    limit: pageSize,
    offset: page * pageSize,
    sortDir: SortDir.DESC,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as Trade[]
    }

    return tableData?.response.filter((e) => e.status === TradeStatus.CLOSE) ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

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
                  className={cn(header.id === "open_block_time" ? "w-36" : "min-w-36 flex-1", {
                    ["justify-end"]:
                      header.id !== "Entry" &&
                      header.id !== "Entry" &&
                      header.id !== "Protocol" &&
                      header.id !== "Trader" &&
                      header.id !== "open_block_time",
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
                    className={cn(
                      cell.column.id === "open_block_time" ? "w-36" : "min-w-36 flex-1",
                      {
                        ["justify-end"]:
                          cell.column.id !== "Entry" &&
                          cell.column.id !== "Protocol" &&
                          cell.column.id !== "Trader" &&
                          cell.column.id !== "open_block_time",
                      }
                    )}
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

      <TableFooter
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
        label="Orders"
      />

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
