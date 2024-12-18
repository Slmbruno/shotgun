"use client"

import { useCallback } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useColumnVisibility, useIsDesktop } from "~/hooks"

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

import { SortDir } from "~/types"
import { cn } from "~/utils"
import { columns } from "./columns"

const SpotHistoryTable = () => {
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ "Size Delta": isDesktop, "Market Price": isDesktop }), [isDesktop])
  )

  const table = useReactTable<any>({
    data: Array.from({ length: 6 }),
    columns,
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
                    ["justify-end"]: header.id !== "time",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn("flex-1", {
                      ["justify-end"]: cell.column.id !== "time",
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columns.length} />
          )}
        </TableBody>
      </Table>
    </>
  )
}

export default SpotHistoryTable
