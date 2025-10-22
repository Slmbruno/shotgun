"use client"

import React, { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useUserLeaderboardQuery } from "@shotgun/hooks/affiliates"
import { useColumnVisibility } from "~/hooks"

import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import { Skeleton } from "~/components/ui"
import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableFooter,
  TableHead,
  TableHeader,
  TableHeaderRow,
  TableWrapper,
} from "~/components/ui/Table"

import { UserReferralStats } from "@shotgun/types/affiliates"
import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

const sorting = ["total_orders", "total_points", "total_users", "total_volume"] as const

const MyReferralsTable = () => {
  const [{ page, pageSize, sortBy }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(10),
    sortBy: parseAsStringLiteral(sorting).withDefault("total_orders"),
  })

  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Tier: isDesktop,
        Orders: isDesktop,
        "Date Registered": isDesktop,
      }),
      [isDesktop]
    )
  )

  const { data: tableData, isLoading } = useUserLeaderboardQuery(apiBaseUrl, {
    sortBy,
    limit: pageSize,
    offset: pageSize * page,
  })

  const data = useMemo(
    () => (isLoading ? (Array(10).fill({}) as UserReferralStats[]) : (tableData?.data ?? [])),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<UserReferralStats>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: true,
  })

  return (
    <TableWrapper className="lg:min-h-[832px]">
      <AuthProtectionOverlay>
        <Table hasFooter className="lg:min-h-[756px]">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableHeaderRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    header={header}
                    className={cn("flex-1", {
                      ["justify-end"]:
                        header.id === "Users" ||
                        header.id === "Orders" ||
                        header.id === "Volume" ||
                        header.id === "Points" ||
                        header.id === "Users Registered",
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
                          className={cn("flex-1", {
                            ["justify-end"]:
                              cell.column.id === "Users" ||
                              cell.column.id === "Orders" ||
                              cell.column.id === "Volume" ||
                              cell.column.id === "Points" ||
                              cell.column.id === "Users Registered",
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

        <TableFooter
          page={page}
          pageSize={pageSize}
          isLoading={isLoading}
          //TODO: get total from api
          total={0}
          hasData={Boolean(tableData)}
          setParams={setParams}
        />
      </AuthProtectionOverlay>
    </TableWrapper>
  )
}

export default MyReferralsTable
