"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useColumnVisibility } from "~/hooks"

import PerpsTradeDetailsSheet from "../../../_components/PerpsTradeDetailsSheet"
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
  TableWrapper,
} from "~/components/ui/Table"

import { SortDir, Trade, TradeStatus } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

interface Props {
  address: string
  protocol: ProtocolKeys | null
}

const OpenOrdersTable = ({ address, protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const [{ openTradeId, page, pageSize }, setParams] = useQueryStates({
    openTradeId: parseAsString,
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
  })

  const { data: tableData, isLoading } = useTraderTradesQuery(perpsApiBaseUrl, {
    address,
    protocol,
    isOpen: true,
    sortDir: SortDir.DESC,
    limit: pageSize,
    offset: page * pageSize,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Protocols: env.NEXT_PUBLIC_DEV_ENV === "true",
      }),
      []
    )
  )

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as Trade[]
    }

    return tableData?.response.filter((e) => e.status === TradeStatus.OPEN) ?? []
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
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  // Automatically open the trade details sheet if tradeId is in the URL
  useEffect(() => {
    if (!openTradeId || !tableData) return

    const trade = tableData.response.find((trade) => trade.id === openTradeId)

    if (trade) {
      setSelectedTrade(trade)
      setIsDialogOpen(true)
    }
  }, [openTradeId, tableData])

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    trade: Trade
  ) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
    await setParams({ openTradeId: trade.id })
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ openTradeId: null })
  }

  return (
    <TableWrapper>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(
                    header.id === "Entry"
                      ? "w-full"
                      : header.id === "open_block_time"
                        ? "w-12"
                        : "min-w-32 flex-1",
                    {
                      ["justify-end"]:
                        header.id !== "Entry" && header.id !== "Protocol" && header.id !== "Type",
                    }
                  )}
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
                      cell.column.id === "Entry"
                        ? "w-full"
                        : cell.column.id === "open_block_time"
                          ? "w-12"
                          : "min-w-32 flex-1",
                      {
                        ["justify-end"]:
                          cell.column.id !== "Entry" &&
                          cell.column.id !== "Protocol" &&
                          cell.column.id !== "Type",
                      }
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback text="No Open Orders" colSpan={columnsData.length} />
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
    </TableWrapper>
  )
}

export default OpenOrdersTable
