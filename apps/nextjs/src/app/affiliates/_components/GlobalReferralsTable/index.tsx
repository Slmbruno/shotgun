"use client"

import React, { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useGlobalLeaderboardQuery } from "@shotgun/hooks/affiliates"
import { useColumnVisibility } from "~/hooks"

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

import { ReferralStats } from "@shotgun/types/affiliates"
import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

const sorting = ["total_orders", "total_points", "total_users", "total_volume"] as const
export type ReferralsSorting = (typeof sorting)[number]

const GlobalReferralsTable = () => {
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Tier: isDesktop,
        Orders: isDesktop,
        "Total Orders": isDesktop,
      }),
      [isDesktop]
    )
  )

  const [{ page, pageSize, sortBy }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(10),
    sortBy: parseAsStringLiteral(sorting).withDefault("total_orders"),
  })

  const { data: tableData, isLoading } = useGlobalLeaderboardQuery(apiBaseUrl, {
    sortBy,
    limit: pageSize,
    offset: pageSize * page,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as ReferralStats[]
    }

    return tableData?.data ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<ReferralStats>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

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
                    { ["justify-end"]: header.id !== "Referrer" },
                    header.id === "#" ? "w-8" : "flex-1"
                  )}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table className="min-h-[756px]">
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      { ["justify-end"]: cell.column.id !== "Referrer" },
                      cell.column.id === "#" ? "w-8" : "flex-1"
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
        //TODO: get total from api
        total={0}
        hasData={Boolean(tableData)}
        setParams={setParams}
      />
    </TableWrapper>
  )
}

export default GlobalReferralsTable
