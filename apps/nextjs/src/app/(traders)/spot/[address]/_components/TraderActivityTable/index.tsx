import React, { useCallback, useMemo } from "react"
import { useParams } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useTradeActivityQuery } from "@shotgun/hooks/spot"
import { useColumnVisibility } from "~/hooks"
import { useInfiniteScroll } from "~/hooks/useInfiniteScroll"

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

import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

const PAGE_SIZE = 20
const ESTIMATED_ROW_HEIGHT = 40

type Props = {
  trader?: boolean
}

const TraderActivityTable = ({ trader = false }: Props) => {
  const address = useParams<{ address: string }>().address

  const { data, fetchNextPage, isFetching, isLoading } = useTradeActivityQuery(spotApiBaseUrl, {
    walletAddress: address,
    chain: ChainKeys.SOLANA,
    limit: PAGE_SIZE,
  })

  const { containerRef, onScroll } = useInfiniteScroll({ fetchNextPage, isFetching })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: trader,
        Actions: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      [trader]
    )
  )

  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(PAGE_SIZE).fill({}) as TradeActivity[]
    }

    return data?.pages.flatMap((page) => page) ?? []
  }, [data?.pages, isLoading])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TradeActivity>({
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
    estimateSize: () => ESTIMATED_ROW_HEIGHT,
    getScrollElement: () => containerRef.current,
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
                  className={cn(
                    header.id === "Date" ? "w-36" : header.id === "Tx" ? "w-12" : "flex-1",
                    {
                      ["justify-end"]:
                        header.id !== "Token" &&
                        header.id !== "Trader" &&
                        header.id !== "Date" &&
                        header.id !== "Tx",
                    }
                  )}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <div
        ref={containerRef}
        className={cn("custom-scrollbar relative size-full overflow-auto")}
        onScroll={onScroll}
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
                        className={cn(
                          cell.column.id === "Date"
                            ? "w-36"
                            : cell.column.id === "Tx"
                              ? "w-12"
                              : "flex-1",
                          {
                            "justify-end":
                              cell.column.id !== "Token" &&
                              cell.column.id !== "Trader" &&
                              cell.column.id !== "Date",
                          }
                        )}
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
export default TraderActivityTable
