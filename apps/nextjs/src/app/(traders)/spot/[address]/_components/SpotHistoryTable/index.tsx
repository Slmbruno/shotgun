"use client"

import { useCallback, useMemo, useRef } from "react"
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

import { SortDir } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

type Props = {
  walletAddress: string
  tokenAddress: string
}

const SpotHistoryTable = ({ walletAddress, tokenAddress }: Props) => {
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const isDesktop = useIsDesktop()

  const { data, fetchNextPage, isFetching, isLoading } = useTradeActivityQuery(spotApiBaseUrl, {
    walletAddress,
    tokenAddress,
    chain: ChainKeys.SOLANA,
    limit: 20,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ "Size Delta": isDesktop, "Market Price": isDesktop }), [isDesktop])
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
  )
  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(20).fill({}) as TradeActivity[]
    }

    return (data?.pages.flatMap((page) => page) ?? []) as TradeActivity[]
  }, [data?.pages, isLoading])

  //called on scroll and possibly on mount to fetch more data as the user scrolls and reaches bottom of table
  const fetchMoreOnBottomReached = useCallback(
    (containerRefElement?: HTMLDivElement | null) => {
      if (containerRefElement) {
        const { scrollHeight, scrollTop, clientHeight } = containerRefElement
        //once the user has scrolled within 500px of the bottom of the table, fetch more data if we can
        if (scrollHeight - scrollTop - clientHeight < 300 && !isFetching) {
          void fetchNextPage()
        }
      }
    },
    [fetchNextPage, isFetching]
  )

  //a check on mount and after a fetch to see if the table is already scrolled to the bottom and immediately needs to fetch more data
  // useEffect(() => {
  //   fetchMoreOnBottomReached(tableContainerRef.current)
  // }, [fetchMoreOnBottomReached])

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
    // <div className="custom-scrollbar size-full overflow-auto">
    //   <table className="w-full">
    //     <TableHeader>
    //       {table.getHeaderGroups().map((headerGroup) => (
    //         <HeaderTableRow key={headerGroup.id}>
    //           {headerGroup.headers.map((header) => (
    //
    //           ))}
    //         </HeaderTableRow>
    //       ))}
    //     </TableHeader>
    //   </table>

    //   <div
    //     onScroll={(e) => fetchMoreOnBottomReached(e.currentTarget)}
    //     ref={tableContainerRef}
    //     className={cn("custom-scrollbar relative size-full")}
    //   >
    //     <table className={cn("size-full caption-bottom border-collapse")}>
    //       <TableBody
    //         style={{
    //           display: "grid",
    //           height: `${rowVirtualizer.getTotalSize()}px`, //tells scrollbar how big the table is
    //         }}
    //       >
    //         {table.getRowModel().rows.length ? (
    //           table.getRowModel().rows.map((row) => (
    //             <TableRow key={row.id}>
    //               {row.getVisibleCells().map((cell) => (
    //
    //               ))}
    //             </TableRow>
    //           ))
    //         ) : (
    //           <TableFallback colSpan={columns.length} />
    //         )}
    //       </TableBody>
    //     </table>

    //     {isFetching && (
    //       <div className="grid h-12 w-full place-content-center">
    //         <div className="flex items-center gap-3">
    //           <p>Loading trades</p>
    //           <Loader size={16} />
    //         </div>
    //       </div>
    //     )}
    //   </div>
    // </div>
    <TableWrapper className="">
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
                  className={cn(
                    header.id === "time" ? "w-12" : header.id === "Action" ? "w-20" : "flex-1",
                    { "justify-end": header.id !== "time" && header.id !== "Action" }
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
                          cell.column.id === "time"
                            ? "w-12"
                            : cell.column.id === "Action"
                              ? "w-24"
                              : "flex-1",
                          {
                            "justify-end": cell.column.id !== "time" && cell.column.id !== "Action",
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

export default SpotHistoryTable
