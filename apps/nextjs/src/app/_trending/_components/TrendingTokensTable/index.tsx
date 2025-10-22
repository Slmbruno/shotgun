"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTrendingTokensQuery } from "@shotgun/hooks/trending"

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

import { TokenInfo, TrendingTokenInfo, TrendingTokenTimeframe } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { useBlacklistStore } from "@shotgun/zustand"

import { isTokenBlacklisted } from "~/app/trenches/utils"
import { trenchesApiBaseUrl } from "~/constants"
import { columns } from "./columns"

const getClassName = (id: string) => {
  return cn(id === "Token" ? "min-w-52 flex-1" : "flex-[0.5]", {
    "justify-end": id === "action",
    "min-w-36": id === "action",
  })
}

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
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} header={header} className={getClassName(header.id)} />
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
                    className="group"
                    onMouseUp={(e) => handleClick(row.original, e)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={getClassName(cell.column.id)}>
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

export default TrendingTokensTable
