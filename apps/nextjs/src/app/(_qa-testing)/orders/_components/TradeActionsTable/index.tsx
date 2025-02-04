"use client"

import { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTradeQuery } from "../../_hooks"
import { useColumnVisibility, useIsDesktop } from "~/hooks"

import { Skeleton } from "../../../../../components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../components/ui/Table"

import { SortDir, TradeAction } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { columns } from "./columns"

interface Props {
  tradeId: string
}

const TradeActionsTable = ({ tradeId }: Props) => {
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        "Size Delta": isDesktop,
        "Market Price": isDesktop,
      }),
      [isDesktop]
    )
  )

  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const data = useMemo(() => {
    if (isLoading) {
      return Array(3).fill({}) as TradeAction[]
    }

    return tableData?.actions.sort((a, b) => b.block_time - a.block_time) ?? []
  }, [isLoading, tableData])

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
                  sortDir={SortDir.DESC}
                  sortBy="Time"
                  className={cn("flex-1", {
                    ["justify-end"]:
                      header.id === "Size Delta" ||
                      header.id === "Coll. Delta" ||
                      header.id === "Market Price" ||
                      header.id === "Collateral Delta",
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
              <TableRow key={row.id}>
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
