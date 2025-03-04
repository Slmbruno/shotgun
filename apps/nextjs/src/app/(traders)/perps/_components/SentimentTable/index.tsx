import React, { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useColumnVisibility } from "~/hooks"

import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { MarketGlobalStats } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

type Props = {
  tableData?: MarketGlobalStats[]
  isLoading: boolean
}

const SentimentTable = ({ tableData, isLoading }: Props) => {
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Size: !isDesktop,
        Traders: isDesktop,
        Volume: isDesktop,
      }),
      [isDesktop]
    )
  )

  //TODO => custom hook?
  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as MarketGlobalStats[]
    }

    return tableData ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-4 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<MarketGlobalStats>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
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
                  className={cn("flex-1", {
                    ["justify-end"]: header.id === "Traders" || header.id === "Volume",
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
                      ["justify-end"]: cell.column.id === "Traders" || cell.column.id === "Volume",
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

export default SentimentTable
