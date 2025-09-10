"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTrendingTokensQuery } from "@shotgun/hooks/trending"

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

import { TokenInfo, TrendingTokenInfo, TrendingTokenTimeframe } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { useBlacklistStore } from "@shotgun/zustand"

import { isTokenBlacklisted } from "~/app/trenches/utils"
import { trenchesApiBaseUrl } from "~/constants"
import { columns } from "./columns"

const PAGE_SIZE = 30

const TrendingTokensTable = ({ tier }: { tier: TrendingTokenTimeframe }) => {
  const { data: tableData, isLoading } = useTrendingTokensQuery(trenchesApiBaseUrl, {
    timeframe: tier,
    sortBy: "market_cap",
  })

  const blacklistItems = useBlacklistStore((s) => s.items)
  const showHidden = useBlacklistStore((s) => s.showHidden)

  const router = useRouter()

  const data = useMemo(() => {
    if (isLoading) {
      return Array(PAGE_SIZE).fill({}) as TrendingTokenInfo[]
    }

    const filteredData = (tableData ?? []).filter(
      (token) =>
        !isTokenBlacklisted(
          {
            address: token.metadata.address,
            dev_address: token.metadata.dev_address,
            symbol: token.metadata.symbol,
            name: token.metadata.name,
          },
          blacklistItems,
          showHidden
        )
    )
    return filteredData
  }, [isLoading, tableData, blacklistItems, showHidden])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="flex h-24 flex-1" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const handleClick = (row: TokenInfo, event: React.MouseEvent) => {
    const isCtrlClick = event.ctrlKey || event.metaKey
    const isMouseMiddleClick = event.button === 1

    const url = `/trade/spot?token=${row.metadata.address}`

    if (isCtrlClick || isMouseMiddleClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }

  return (
    <TableWrapper>
      <table>
        <TableHeader className="bg-card">
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(header.id === "Token" ? "min-w-52 flex-1" : "flex-[0.5]", {
                    "justify-end": header.id === "action",
                    "min-w-36": header.id === "action",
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
              <TableRow
                key={row.id}
                className="group"
                onMouseUp={(e) => handleClick(row.original, e)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Token" ? "min-w-52 flex-1" : "flex-[0.5]", {
                      "justify-end": cell.column.id === "action",
                      "min-w-36": cell.column.id === "action",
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
    </TableWrapper>
  )
}

export default TrendingTokensTable
