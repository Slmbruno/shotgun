"use client"

import React, { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useGlobalLeaderboardQuery } from "@shotgun/hooks/referrals"
import { useColumnVisibility } from "~/hooks"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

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

import { ReferralStats, SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

const sorting = ["total_orders", "total_points", "total_users", "total_volume"] as const
export type ReferralsSorting = (typeof sorting)[number]

const GlobalReferralsTable = () => {
  const wallet = useAccountStore((s) => s.wallet)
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

  const [{ page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(sorting).withDefault("total_orders"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useGlobalLeaderboardQuery(apiBaseUrl, {
    sortBy,
    sortDir,
    limit: pageSize,
    offset: pageSize * page,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(20).fill({}) as ReferralStats[]
    }

    return tableData?.response ?? []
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
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(
                    {
                      ["justify-end"]:
                        header.id === "#" ||
                        header.id === "Volume" ||
                        header.id === "Total Orders" ||
                        header.id === "Users Registered" ||
                        header.column.id === "Earnings",
                    },
                    header.id === "#" ? "w-8" : "flex-1"
                  )}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className={cn({
                  ["bg-gradient-to-r from-white/5 to-white/0"]:
                    row.original.wallet_address === wallet?.address,
                })}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      {
                        ["justify-end"]:
                          cell.column.id === "#" ||
                          cell.column.id === "Total Orders" ||
                          cell.column.id === "Volume" ||
                          cell.column.id === "Users Registered" ||
                          cell.column.id === "Earnings",
                      },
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
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
      />
    </TableWrapper>
  )
}

export default GlobalReferralsTable
