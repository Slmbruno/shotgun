"use client"

import { useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from "@tanstack/react-table"
import { ChevronUp } from "lucide-react"

import { useIsDesktop } from "~/hooks"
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
import { useTradeQuery } from "../../../../hooks/queries"
import { TradeAction } from "../../../../types"
import { cn } from "../../../../utils"
import { columns } from "./columns"

interface Props {
  tradeId: string
}

const TradeActionsTable = ({ tradeId }: Props) => {
  const isDesktop = useIsDesktop()

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    "Size Delta": isDesktop,
    "Market Price": isDesktop,
  })

  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const data = useMemo(
    () =>
      isLoading
        ? Array(3).fill({})
        : tableData?.actions.sort((a, b) => b.block_time - a.block_time) || [],
    [isLoading, tableData?.actions]
  )

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
    [isLoading]
  )

  const table = useReactTable<TradeAction>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  useEffect(() => {
    setColumnVisibility({
      "Size Delta": isDesktop,
      "Market Price": isDesktop,
    })
  }, [isDesktop])

  return (
    <>
      <table>
        <TableHeader className="bg-[#1C1D28]">
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn("flex-1", {
                    ["justify-end"]:
                      header.id === "Size Delta" ||
                      header.id === "Coll. Delta" ||
                      header.id === "Market Price" ||
                      header.id === "Collateral Delta",
                  })}
                >
                  {!header.isPlaceholder && (
                    <div className="flex items-center gap-1 truncate">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.id === "Time" && <ChevronUp size={12} />}
                    </div>
                  )}
                </TableHead>
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>
      <Table>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="odd:bg-[#222330]">
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn("flex-1", {
                      ["justify-end"]:
                        cell.column.id === "Size Delta" ||
                        cell.column.id === "Coll. Delta" ||
                        cell.column.id === "Market Price" ||
                        cell.column.id === "Collateral Delta",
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
    </>
  )
}

export default TradeActionsTable
