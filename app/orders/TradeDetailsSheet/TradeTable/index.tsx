"use client"

import { useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from "@tanstack/react-table"

import TableFallback from "../../../../components/TableFallback"
import { Skeleton } from "../../../../components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../components/ui/Table"
import { useIsDesktop } from "../../../../hooks"
import { useTradeQuery } from "../../../../hooks/queries"
import { Trade } from "../../../../types"
import { cn } from "../../../../utils"
import { columns } from "./columns"

interface Props {
  tradeId: string
}

const TradeTable = ({ tradeId }: Props) => {
  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const isDesktop = useIsDesktop()

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    Trader: !isDesktop,
    "Paid Fees": isDesktop,
    "Unr. PnL": isDesktop,
  })

  const data = useMemo(
    () => (isLoading ? Array(1).fill({}) : tableData ? [{ ...tableData }] : []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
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

  return (
    <Table>
      <TableHeader className="!bg-transparent">
        {table.getHeaderGroups().map((headerGroup) => (
          <HeaderTableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                className={cn("flex-1", {
                  ["lg:flex-[2]"]: header.id === "Notional Size",
                  ["justify-end"]:
                    header.id === "Notional Size" ||
                    header.id === "Entry" ||
                    header.id === "Unr. PnL" ||
                    header.id === "Paid Fees",
                })}
              >
                {!header.isPlaceholder &&
                  flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </HeaderTableRow>
        ))}
      </TableHeader>

      <TableBody>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} className="odd:bg-[#222330]">
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn("flex-1", {
                    ["lg:flex-[2]"]: cell.column.id === "Notional Size",
                    ["justify-end"]:
                      cell.column.id === "Notional Size" ||
                      cell.column.id === "Entry" ||
                      cell.column.id === "Unr. PnL" ||
                      cell.column.id === "Paid Fees",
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
  )
}

export default TradeTable
