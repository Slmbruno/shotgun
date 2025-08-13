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

import { solanaApiBaseUrl } from "~/constants"
import { columns } from "./columns"

const TrendingTokensTable = ({ tier }: { tier: TrendingTokenTimeframe }) => {
  const { data: tableData, isLoading } = useTrendingTokensQuery(solanaApiBaseUrl, {
    timeframe: tier,
    sortBy: "market_cap",
  })
  const pageSize = 30

  const router = useRouter()

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as TrendingTokenInfo[]
    }

    return tableData ?? []
  }, [isLoading, pageSize, tableData])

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
                  className={cn(header.id === "Token" ? "flex-[2.5]" : "flex-[1]", {
                    "justify-end":
                      header.id !== "Token" &&
                      header.id !== "Liquidity" &&
                      header.id !== "Initial Liquidity" &&
                      header.id !== "Created" &&
                      header.id !== "TXNs",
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
              <TableRow key={row.id} onMouseUp={(e) => handleClick(row.original, e)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Token" ? "flex-[2.5]" : "flex-[1]", {
                      "justify-end":
                        cell.column.id !== "Token" &&
                        cell.column.id !== "Liquidity" &&
                        cell.column.id !== "Initial Liquidity" &&
                        cell.column.id !== "Created" &&
                        cell.column.id !== "TXNs",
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
