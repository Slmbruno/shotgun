"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTradersQuery } from "@shotgun/hooks/perps"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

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
  TableWrapper,
} from "~/components/ui/Table"

import { SortDir, Tier, TraderStats } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { columns } from "./columns"

const PAGE_SIZE = 5

type Props = {
  protocol: ProtocolKeys | null
}

const FollowersTable = ({ protocol }: Props) => {
  const router = useRouter()

  const { data: tableData, isLoading } = useTradersQuery(apiBaseUrl, {
    tier: Tier.ALL_TIME,
    page: 0,
    sortBy: "number_followers",
    sortDir: SortDir.DESC,
    protocols: protocol ? [protocol] : [],
    traderAddresses: [],
    limit: PAGE_SIZE,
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
                  className={cn(header.id === "#" ? "w-8" : "flex-1", {
                    "justify-end": header.id !== "Trader",
                  })}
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
                onClick={() =>
                  !isLoading &&
                  router.push(
                    `/perps/${row.original.wallet_address}?protocol=${row.original.protocol}`
                  )
                }
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "#" ? "w-8" : "flex-1", {
                      "justify-end": cell.column.id !== "Trader",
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

export default FollowersTable
