import React, { useCallback, useEffect, useMemo, useRef } from "react"
import { useParams } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useTradeActivityQuery } from "@shotgun/hooks/spot"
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
  TableWrapper,
} from "~/components/ui/Table"

import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"

type Props = {
  trader?: boolean
}

const TraderActivityTable = ({ trader = false }: Props) => {
  const isDesktop = useIsDesktop()

  const address = useParams<{ address: string }>().address

  const tableContainerRef = useRef<HTMLDivElement>(null)
  const { data, fetchNextPage, isFetching, isLoading } = useTradeActivityQuery(spotApiBaseUrl, {
    walletAddress: address,
    chain: ChainKeys.SOLANA,
    limit: 20,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: trader,
        Actions: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      [trader]
    )
  )

  //flatten the array of arrays from the useInfiniteQuery hook
  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(20).fill({}) as TradeActivity[]
    }

    return (data?.pages.flatMap((page) => page) ?? []) as TradeActivity[]
  }, [data?.pages, isLoading])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-8 w-full" /> }))
        : columns,
    [isLoading]
  )
  //called on scroll and possibly on mount to fetch more data as the user scrolls and reaches bottom of table
  const fetchMoreOnBottomReached = useCallback(
    (containerRefElement?: HTMLDivElement | null) => {
      if (containerRefElement) {
        const { scrollHeight, scrollTop, clientHeight } = containerRefElement
        //once the user has scrolled within 500px of the bottom of the table, fetch more data if we can
        if (scrollHeight - scrollTop - clientHeight < 500 && !isFetching) {
          if (isDesktop) {
            // TODO
            void fetchNextPage()
          }
        }
      }
    },
    [fetchNextPage, isDesktop, isFetching]
  )

  //a check on mount and after a fetch to see if the table is already scrolled to the bottom and immediately needs to fetch more data
  useEffect(() => {
    fetchMoreOnBottomReached(tableContainerRef.current)
  }, [fetchMoreOnBottomReached])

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
    estimateSize: () => 52, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => tableContainerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 5,
  })

  return (
    <TableWrapper>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(
                    header.id === "Time"
                      ? "w-12"
                      : header.id === "Type"
                        ? "w-24"
                        : header.id === "Token"
                          ? "flex-[2]"
                          : "flex-1",
                    {
                      ["justify-end"]:
                        header.id !== "Token" &&
                        header.id !== "Time" &&
                        header.id !== "Type" &&
                        header.id !== "Trader",
                    }
                  )}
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
                        className={cn(
                          cell.column.id === "Time"
                            ? "w-12"
                            : cell.column.id === "Type"
                              ? "w-24"
                              : cell.column.id === "Token"
                                ? "flex-[2]"
                                : "flex-1",
                          {
                            ["justify-end"]:
                              cell.column.id !== "Token" &&
                              cell.column.id !== "Time" &&
                              cell.column.id !== "Type" &&
                              cell.column.id !== "Trader",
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
    </TableWrapper>
  )
}
export default TraderActivityTable
