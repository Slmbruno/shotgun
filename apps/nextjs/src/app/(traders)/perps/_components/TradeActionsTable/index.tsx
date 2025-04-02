"use client"

import { useCallback, useMemo, useRef } from "react"
import { usePathname } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useTradeActionsQuery } from "@shotgun/hooks/perps"
import { useColumnVisibility } from "~/hooks"

import Loader from "~/components/Loader"
import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { SortDir, TradeAction } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

const PAGE_SIZE = 20

interface Props {
  tradeId: string
}

const TradeActionsTable = ({ tradeId }: Props) => {
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const pathname = usePathname()
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: pathname.includes("copy-trade"),
        "Copied By": pathname.includes("copy-trade"),
        "Size Delta": isDesktop,
        "Market Price": isDesktop,
      }),
      [isDesktop, pathname]
    )
  )

  const { data, fetchNextPage, isLoading, isFetching, hasNextPage } = useTradeActionsQuery(
    perpsApiBaseUrl,
    {
      id: tradeId,
      limit: PAGE_SIZE,
    }
  )

  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(20).fill({}) as TradeAction[]
    }

    return data?.pages.flatMap((page) => page.response) ?? []
  }, [data, isLoading])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
  )

  //called on scroll and possibly on mount to fetch more data as the user scrolls and reaches bottom of table
  const fetchMoreOnBottomReached = useCallback(
    (containerRefElement?: HTMLDivElement | null) => {
      if (containerRefElement) {
        const { scrollHeight, scrollTop, clientHeight } = containerRefElement
        //once the user has scrolled within 500px of the bottom of the table, fetch more data if we can
        if (scrollHeight - scrollTop - clientHeight < 300 && !isFetching && hasNextPage) {
          void fetchNextPage()
        }
      }
    },
    [fetchNextPage, isFetching, hasNextPage]
  )

  const table = useReactTable<TradeAction>({
    data: flatData,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const { rows } = table.getRowModel()

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 40, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => tableContainerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 5,
  })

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
                  sortDir={SortDir.DESC}
                  sortBy="Time"
                  className={cn(header.id === "Tx" ? "w-12" : "flex-1", {
                    ["justify-end"]:
                      header.id === "Size Delta" ||
                      header.id === "Coll. Delta" ||
                      header.id === "Market Price",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <div
        ref={tableContainerRef}
        className={cn("relative size-full overflow-auto")}
        onScroll={(e) => fetchMoreOnBottomReached(e.currentTarget)}
      >
        <table className={cn("size-full caption-bottom border-collapse")}>
          <TableBody
            className="grid"
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`, //tells scrollbar how big the table is
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index]!

              return (
                <TableRow
                  key={row.id}
                  data-index={virtualRow.index} //needed for dynamic row height measurement
                  ref={(node) => rowVirtualizer.measureElement(node)} //measure dynamic row height
                  className="absolute"
                  style={{
                    transform: `translateY(${virtualRow.start}px)`, //this should always be a `style` as it changes on scroll
                  }}
                >
                  {row.getVisibleCells().map((cell) => {
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(cell.column.id === "Tx" ? "w-12" : "flex-1", {
                          ["justify-end"]:
                            cell.column.id === "Size Delta" ||
                            cell.column.id === "Coll. Delta" ||
                            cell.column.id === "Market Price",
                        })}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </table>

        {isFetching && (
          <div className="grid h-12 w-full place-content-center">
            <div className="flex items-center gap-3">
              <p>Loading trades</p>
              <Loader size={16} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default TradeActionsTable
