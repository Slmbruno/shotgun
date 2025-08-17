"use client"

import React, { useCallback, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useColumnVisibility } from "~/hooks"

import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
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
import useWalletDataClient from "../useWalletData"
import { columns } from "./columns"

export type SpotTradingTradeWithMaxValue = SpotTransaction & {
  maxValue: number
}

const AllTradesTable = ({ filter }: { filter: "dev" | "you" | null }) => {
  const tableData = useSpotTradingStore((s) => s.transactions)
  const isTokenInfoLoading = useSpotTradingStore((s) => s.isTokenInfoLoading)
  const isTopTradersLoading = useSpotTradingStore((s) => s.isTopTradersLoading)
  const isTopHoldersLoading = useSpotTradingStore((s) => s.isTopHoldersLoading)
  const isTransactionsLoading = useSpotTradingStore((s) => s.isTransactionsLoading)
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)

  const router = useRouter()
  const isDesktop = useIsDesktop()
  const { spotWallets } = useWalletDataClient()
  const containerRef = useRef(null)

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

    return tableData
      .filter((trade) => {
        if (filter === "dev") {
          return trade.wallet === tokenInfo?.metadata.dev_address
        }

        if (filter === "you") {
          return spotWallets?.some((wallet) => wallet.address === trade.wallet)
        }

        return true
      })
      .map((trade) => ({ ...trade, maxValue: maxUSDValue }))
  }, [filter, isLoading, maxUSDValue, spotWallets, tableData, tokenInfo?.metadata.dev_address])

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

  const { rows } = table.getRowModel()

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 40, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => containerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectl´´
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 15,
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
                  className={cn(header.id === "time" || header.id === "Type" ? "w-16" : "flex-1")}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <div ref={containerRef} className="custom-scrollbar relative size-full overflow-auto">
        <table className={cn("size-full caption-bottom border-collapse")}>
          <TableBody
            className="grid"
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`, //tells scrollbar how big the table is
            }}
          >
            {rowVirtualizer.getVirtualItems().length ? (
              rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index]!

                return (
                  <TableRow
                    key={row.id}
                    data-index={virtualRow.index} //needed for dynamic row height measurement
                    ref={(node) => rowVirtualizer.measureElement(node)} //measure dynamic row height
                    style={{
                      transform: `translateY(${virtualRow.start}px)`, //this should always be a `style` as it changes on scroll
                    }}
                    className={cn("group absolute border-none!", {
                      "bg-border-subtle/20": virtualRow.index % 2 !== 0,
                    })}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleClick(e, row.original.wallet)
                    }}
                    onMouseUp={(e) => {
                      e.stopPropagation()
                      onMouseUp(e, row.original.wallet)
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "group relative py-2!",
                          cell.column.id === "time" || cell.column.id === "Type" ? "w-16" : "flex-1"
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })
            ) : (
              <TableFallback text="No Trades Found" colSpan={columnsData.length} />
            )}
          </TableBody>
        </table>
      </div>
    </>
  )
}

export default AllTradesTable
