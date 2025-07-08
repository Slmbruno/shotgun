"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, Row, useReactTable } from "@tanstack/react-table"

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

import { TokenInfo, TrendingTokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { columns } from "./columns"

const pageSize = 20

type Props = {
  tableData?: TrendingTokenInfo[]
  isLoading: boolean
  onClose: () => void
  className?: string
}

const SpotSearchTable = ({ tableData, isLoading, onClose, className }: Props) => {
  const router = useRouter()

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as TrendingTokenInfo[]
    }

    return tableData ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="flex h-9 flex-1" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = (row: Row<TokenInfo>) => {
    router.push(`/trade/spot?token=${row.original.metadata.address}`)
    onClose()
  }

  return (
    <TableWrapper className={cn("border-none bg-transparent!", className)}>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(
                    "px-4!",
                    header.id === "Trending Tokens" ? "flex-[2.5]" : "flex-[1]",
                    {
                      "justify-end": header.id !== "Trending Tokens",
                    }
                  )}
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
              <TableRow key={row.id} onClick={() => handleRowClick(row)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-4! py-2.5!",
                      cell.column.id === "Trending Tokens" ? "flex-[2.5]" : "flex-[1]",
                      {
                        "justify-end": cell.column.id !== "Trending Tokens",
                      }
                    )}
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

export default SpotSearchTable
