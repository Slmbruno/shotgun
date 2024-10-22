"use client"

import React, { useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import TableFallback from "../../../components/TableFallback"
import { Skeleton } from "../../../components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/Table"
import { ProtocolKeys } from "../../../constants/protocols"
import { useTradesQuery } from "../../../hooks/queries"
import { SortDir, Trade } from "../../../types"
import { cn } from "../../../utils"
import TradeDetailsSheet from "../../orders/components/TradeDetailsSheet"
import { columns } from "./columns"

const tradesSorting = ["open_block_time", "size"] as const
export type TradesSortType = (typeof tradesSorting)[number]

interface Props {
  protocol: ProtocolKeys | null
}

const TopOpenOrdersTable = ({ protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const [{ isOpen, page, pageSize, sortBy, sortDir }] = useQueryStates({
    isOpen: parseAsBoolean.withDefault(true),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(5),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault("size"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useTradesQuery(
    [],
    protocol ? [protocol] : [],
    isOpen,
    sortBy,
    sortDir,
    pageSize,
    pageSize * page
  )

  const data = useMemo(
    () => (isLoading ? Array(pageSize).fill({}) : tableData?.response || []),
    [isLoading, pageSize, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({
            ...col,
            cell: () => <Skeleton className="h-[34px] w-full lg:h-6" />,
          }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn("flex-1", {
                    "justify-end": header.id === "size" || header.id === "Unr. PnL",
                  })}
                >
                  {!header.isPlaceholder && (
                    <div
                      className={cn(
                        "flex items-center gap-1 truncate",
                        header.column.getCanSort()
                          ? "cursor-pointer select-none hover:text-text"
                          : "pointer-events-none"
                      )}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </div>
                  )}
                </TableHead>
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn("flex-1", {
                      "justify-end": cell.column.id === "size" || cell.column.id === "Unr. PnL",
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

      {selectedTrade && (
        <TradeDetailsSheet
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  )
}

export default TopOpenOrdersTable
