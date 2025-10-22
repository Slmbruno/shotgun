"use client"

import React, { useCallback, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { SpotTradingTradeWithMaxValue, useTradesData } from "../../_hooks/useTradesData"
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

import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"

const getClassName = (id: string) => {
  return cn(id === "time" || id === "Type" ? "w-16" : "flex-1")
}

export type TradesFilter = "dev" | "you" | "favorites" | null

const AllTradesTable = ({ filter }: { filter: TradesFilter }) => {
  const router = useRouter()
  const isDesktop = useIsDesktop()
  const containerRef = useRef(null)

  const { data, isLoading } = useTradesData(filter)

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
    overscan: 8,
  })

  const onMouseUp = (event: React.MouseEvent, wallet: string) => {
    if (event.button === 1) {
      event.stopPropagation()

      window.open(`/traders/spot?wallet=${wallet}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, wallet: string) => {
    event.stopPropagation()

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
              <TableHead
                key={header.id}
                header={header}
                sortBy="time"
                className={getClassName(header.id)}
              />
            ))}
          </TableHeaderRow>
        ))}
      </TableHeader>

      <TableBodyWrapper>
        <TableBody ref={containerRef}>
          <TableBodyContent style={{ height: `${rowVirtualizer.getTotalSize()}px` }}>
            {rowVirtualizer.getVirtualItems().length ? (
              rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index]!

                return (
                  <TableBodyRow
                    key={row.id}
                    data-index={virtualRow.index}
                    ref={(node) => rowVirtualizer.measureElement(node)}
                    className={cn("group absolute border-none!", {
                      "bg-border-subtle/20": virtualRow.index % 2 !== 0,
                    })}
                    style={{ transform: `translateY(${virtualRow.start}px)` }}
                    onClick={(e) => handleClick(e, row.original.wallet)}
                    onMouseUp={(e) => onMouseUp(e, row.original.wallet)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn("group relative py-2!", getClassName(cell.column.id))}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableBodyRow>
                )
              })
            ) : (
              <TableFallback text="No Trades Found" />
            )}
          </TableBodyContent>
        </TableBody>
      </TableBodyWrapper>
    </Table>
  )
}

export default AllTradesTable
