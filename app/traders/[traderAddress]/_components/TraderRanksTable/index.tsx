"use client"

import React, { useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { TraderRank } from "../../hooks/useTraderRankQuery"

import { Skeleton } from "~/components/ui"
import {
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableRow,
  TableWrapper,
} from "~/components/ui/Table"

import { cn } from "~/utils"
import { columns } from "./columns"

interface Props {
  tableData: TraderRank[]
  isLoading: boolean
}

const TraderRanksTable = ({ tableData, isLoading }: Props) => {
  const data = useMemo<TraderRank[]>(() => {
    return isLoading ? Array(10).fill({}) : tableData
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )
  const table = useReactTable<TraderRank>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <TableWrapper className="lg:rounded-none lg:border-none">
      <Table>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn("!p-2", cell.column.id === "position" ? "w-12" : "flex-1", {
                      "justify-end": cell.column.id === "value",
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
    </TableWrapper>
  )
}

export default TraderRanksTable
