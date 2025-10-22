"use client"

import React, { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { TraderRank } from "~/app/(_qa-testing)/trader-leaderboard/_hooks/useTraderRankQuery"
import { useColumnVisibility } from "~/hooks"

import { Skeleton } from "~/components/ui"
import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableHeaderRow,
  TableWrapper,
} from "~/components/ui/Table"

import { cn } from "@shotgun/utils"

import { LeaderboardTab } from "~/app/(_qa-testing)/trader-leaderboard/page"
import { columns } from "./columns"

interface Props {
  tableData: TraderRank[]
  isLoading: boolean
  tab: LeaderboardTab
}

const TraderRanksTable = ({ tableData, isLoading, tab }: Props) => {
  const data = useMemo(() => {
    if (isLoading) {
      return Array(20).fill({}) as TraderRank[]
    }

    return tableData
  }, [isLoading, tableData])

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        currency_value: tab !== "win_rate",
        percentage_value: tab === "win_rate",
      }),
      [tab]
    )
  )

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
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: true,
  })

  return (
    <TableWrapper>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(header.id === "position" ? "w-12" : "flex-1", {
                    "justify-end":
                      header.id === "currency_value" || header.id === "percentage_value",
                  })}
                />
              ))}
            </TableHeaderRow>
          ))}
        </TableHeader>

        <TableBodyWrapper>
          <TableBody>
            <TableBodyContent>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableBodyRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn("p-2!", cell.column.id === "position" ? "w-12" : "flex-1", {
                          "justify-end":
                            cell.column.id === "currency_value" ||
                            cell.column.id === "percentage_value",
                        })}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableBodyRow>
                ))
              ) : (
                <TableFallback />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
      </Table>
    </TableWrapper>
  )
}

export default TraderRanksTable
