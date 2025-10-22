"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useColumnVisibility } from "~/hooks"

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
} from "~/components/ui/Table"

import { TopTrader } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import useSpotTradingStore from "../../useSpotTradingStore"
import { columns } from "./columns"

const getClassName = (id: string) => {
  return cn(id === "Rank" ? "w-12" : id === "Trader" ? "flex-1" : "flex-[0.5]")
}

const HoldersTable = () => {
  const router = useRouter()
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Protocols: env.NEXT_PUBLIC_DEV_ENV === "true",
        Size: isDesktop,
        Leverage: isDesktop,
        Health: isDesktop,
        Protocol: isDesktop,
      }),
      [isDesktop]
    )
  )

  const { topHolders: holdersData, isTopHoldersLoading: isLoading } = useSpotTradingStore()

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as TopTrader[]
    }

    return [...(holdersData ?? [])].sort((a, b) => b.remaining - a.remaining)
  }, [isLoading, holdersData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const onMouseUp = (event: React.MouseEvent, wallet: string) => {
    if (event.button === 1) {
      window.open(`/traders/spot/${wallet}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, wallet: string) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/traders/spot/${wallet}`, "_blank")
    } else {
      router.push(`/traders/spot/${wallet}`)
    }
  }

  return (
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
                  onClick={(e) => handleClick(e, row.original.address)}
                  onMouseUp={(e) => onMouseUp(e, row.original.address)}
                  className="even:bg-border-subtle/20 border-none!"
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
  )
}

export default HoldersTable
