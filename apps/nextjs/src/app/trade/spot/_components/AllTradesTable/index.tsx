"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useColumnVisibility } from "~/hooks"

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
} from "~/components/ui/Table"

import { SpotTransaction } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import useSpotTradingStore from "../../useSpotTradingStore"
import { columns } from "./columns"

export type SpotTradingTradeWithMaxValue = SpotTransaction & {
  maxValue: number
}

const AllTradesTable = () => {
  const isDesktop = useIsDesktop()
  const router = useRouter()
  const tableData = useSpotTradingStore((s) => s.transactions)
  const isTokenInfoLoading = useSpotTradingStore((s) => s.isTokenInfoLoading)
  const isTopTradersLoading = useSpotTradingStore((s) => s.isTopTradersLoading)
  const isTopHoldersLoading = useSpotTradingStore((s) => s.isTopHoldersLoading)
  const isTransactionsLoading = useSpotTradingStore((s) => s.isTransactionsLoading)

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Protocols: env.NEXT_PUBLIC_DEV_ENV === "true",
        Size: isDesktop,
        Leverage: isDesktop,
        Health: isDesktop,
        Protocol: isDesktop,
        Actions: env.NEXT_PUBLIC_DEV_ENV === "true",
      }),
      [isDesktop]
    )
  )

  const isLoading =
    isTokenInfoLoading || isTopTradersLoading || isTopHoldersLoading || isTransactionsLoading

  const maxUSDValue = useMemo(() => {
    return Math.max(...tableData.map((trade) => trade.volume_usd))
  }, [tableData])

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as SpotTradingTradeWithMaxValue[]
    }

    return tableData.map((trade) => ({ ...trade, maxValue: maxUSDValue }))
  }, [isLoading, maxUSDValue, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<SpotTradingTradeWithMaxValue>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const onMouseUp = (event: React.MouseEvent, wallet: string) => {
    if (event.button === 1) {
      window.open(`/traders/spot?wallet=${wallet}`, "_blank")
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
    <>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  sortBy="time"
                  className={cn(header.id === "time" || header.id === "Type" ? "w-16" : "flex-1", {
                    "justify-end": header.id === "Trader",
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
                onClick={(e) => handleClick(e, row.original.wallet)}
                onMouseUp={(e) => onMouseUp(e, row.original.wallet)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "group relative py-2!",
                      cell.column.id === "time" || cell.column.id === "Type" ? "w-16" : "flex-1",
                      {
                        "justify-end": cell.column.id === "Trader",
                      }
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback text="No Trades Found" colSpan={columnsData.length} />
          )}
        </TableBody>
      </Table>
    </>
  )
}

export default AllTradesTable
