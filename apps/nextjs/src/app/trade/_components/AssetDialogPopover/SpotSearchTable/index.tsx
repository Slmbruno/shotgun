"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, Row, useReactTable } from "@tanstack/react-table"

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

import { TokenInfo, TrendingTokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { columns } from "./columns"

const pageSize = 20

const getClassname = (id: string) => {
  return cn("px-4!", id === "Trending Tokens" ? "flex-[2.5]" : "flex-[1]")
}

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
    manualPagination: true,
  })

  const handleRowClick = (row: Row<TokenInfo>) => {
    router.push(`/trade/spot?token=${row.original.metadata.address}`)
    onClose()
  }

  return (
    <TableWrapper className={cn("border-none bg-transparent!", className)}>
      <Table>
        <TableHeader className="min-w-[898px]!">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} header={header} className={getClassname(header.id)} />
              ))}
            </TableHeaderRow>
          ))}
        </TableHeader>

        <TableBodyWrapper>
          <TableBody className="min-w-[898px]!">
            <TableBodyContent>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableBodyRow key={row.id} onClick={() => handleRowClick(row)} className="group">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn("py-2.5!", getClassname(cell.column.id))}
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
    </TableWrapper>
  )
}

export default SpotSearchTable
