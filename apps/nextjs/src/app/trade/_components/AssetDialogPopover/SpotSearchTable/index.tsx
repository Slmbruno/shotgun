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

import { TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { columns } from "./columns"

const pageSize = 20

type Props = {
  tableData?: TokenInfo[]
  searchTerm: string
  isLoading: boolean
  onClose: () => void
  className?: string
}

const SpotSearchTable = ({ tableData, searchTerm, isLoading, onClose, className }: Props) => {
  const router = useRouter()

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as TokenInfo[]
    }

    if (!tableData) return []

    const searchTermLower = searchTerm.toLowerCase()

    if (!searchTermLower) return tableData

    return tableData.filter((entry) => {
      return (
        entry.metadata.symbol?.toLowerCase().includes(searchTermLower) ||
        entry.metadata.name?.toLowerCase().includes(searchTermLower) ||
        entry.metadata.address.toLowerCase().includes(searchTermLower)
      )
    })
  }, [isLoading, searchTerm, tableData])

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
