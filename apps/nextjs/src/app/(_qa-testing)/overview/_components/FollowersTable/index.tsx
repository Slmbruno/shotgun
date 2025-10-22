"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTradersQuery } from "@shotgun/hooks/perps"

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

import { SortDir, Tier, TraderStats } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"
import { columns } from "./columns"

const PAGE_SIZE = 5

const getClassname = (id: string) =>
  cn(id !== "Trader" && id !== "#" ? "flex-1" : "w-8", {
    "justify-end": id !== "Trader",
  })

const FollowersTable = () => {
  const router = useRouter()

  const { data: tableData, isLoading } = useTradersQuery(apiBaseUrl, {
    tier: Tier.ALL_TIME,
    page: 0,
    sortBy: "number_followers",
    sortDir: SortDir.DESC,
    protocols: [],
    limit: PAGE_SIZE,
    hasOpenTrade: false,
    offset: 0,
    filters: {},
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(PAGE_SIZE).fill({}) as TraderStats[]
    }

    return tableData?.response ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({
            ...col,
            cell: () => <Skeleton className="h-[30px] w-full lg:h-6" />,
          }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TraderStats>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  return (
    <TableWrapper>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} header={header} className={getClassname(header.id)} />
              ))}
            </TableHeaderRow>
          ))}
        </TableHeader>

        <TableBodyWrapper>
          <TableBody>
            <TableBodyContent>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableBodyRow
                    key={row.id}
                    onClick={() =>
                      !isLoading &&
                      router.push(
                        `/traders/perps/${row.original.wallet_address}?protocol=${row.original.protocols[0]}`
                      )
                    }
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={getClassname(cell.column.id)}>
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

export default FollowersTable
