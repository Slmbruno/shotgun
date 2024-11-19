"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTradersQuery } from "~/app/traders/hooks"

import TableFallback from "~/components/TableFallback"
import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from "~/components/ui/Table"

import { ProtocolKeys } from "~/constants/protocols"
import { SortDir, Tier, TraderStats } from "~/types"
import { cn } from "~/utils"
import { columns } from "./columns"

const PAGE_SIZE = 5

type Props = {
  protocol: ProtocolKeys | null
}

const FollowersTable = ({ protocol }: Props) => {
  const router = useRouter()

  const { data: tableData, isLoading } = useTradersQuery({
    tier: Tier.ALL_TIME,
    page: 0,
    sortBy: "number_followers",
    sortDir: SortDir.DESC,
    protocols: protocol ? [protocol] : [],
    traderAddresses: [],
    limit: PAGE_SIZE,
    offset: 0,
    filters: [],
  })

  const data = useMemo(
    () => (isLoading ? Array(PAGE_SIZE).fill({}) : tableData?.response || []),
    [isLoading, tableData]
  )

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
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={() =>
                  !isLoading &&
                  router.push(
                    `/traders/${row.original.wallet_address}${row.original.protocol ? `?protocol=${row.original.protocol}` : ""}`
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
