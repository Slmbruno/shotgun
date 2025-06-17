"use client"

import { useCallback, useMemo, useRef } from "react"
import { useParams, usePathname } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Loader } from "lucide-react"

import { useTradeActionsQuery } from "@shotgun/hooks/perps"
import { getTradeFills, useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"
import { useColumnVisibility, useInfiniteScroll } from "~/hooks"

import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { SortDir, Trade, TradeAction, TradeStatus } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

const PAGE_SIZE = 20

interface Props {
  trade: Trade
}

const TradeActionsTable = ({ trade }: Props) => {
  const pathname = usePathname()
  const isDesktop = useIsDesktop()
  const { address } = useParams<{ address: string }>()

  const isHyperliquid = useMemo(
    () => trade.protocol === PerpsProtocolKeys.HYPERLIQUID,
    [trade.protocol]
  )

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: pathname.includes("copy-trade"),
        "Copied By": pathname.includes("copy-trade"),
        Tx: isDesktop,
        "Size Delta": isDesktop,
        "Coll. Delta": !isHyperliquid,
        Leverage: !isHyperliquid,
        "Market Price": isDesktop,
      }),
      [isDesktop, isHyperliquid, pathname]
    )
  )

  const {
    data,
    fetchNextPage,
    isLoading: isPerpsLoading,
    isFetching,
  } = useTradeActionsQuery(perpsApiBaseUrl, {
    trade,
    limit: PAGE_SIZE,
    protocol: trade.protocol,
  })

  const infiniteScroll = useInfiniteScroll({ fetchNextPage, isFetching })
  const dummyRef = useRef(null)

  const containerRef = isHyperliquid ? dummyRef : infiniteScroll.containerRef
  const onScroll = isHyperliquid ? undefined : infiniteScroll.onScroll

  const { data: hyperliquidData, isLoading: isHyperliquidLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    address,
    trade.protocol
  )

  const isLoading = useMemo(() => {
    if (!isHyperliquid) {
      return isPerpsLoading
    }

    if (trade.status === TradeStatus.OPEN) {
      return isHyperliquidLoading
    }

    return false
  }, [isHyperliquid, isHyperliquidLoading, isPerpsLoading, trade.status])

  const tableData = useMemo(() => {
    if (!isHyperliquid) {
      return data?.pages.flatMap((page) => page.response) ?? []
    }

    return getTradeFills(
      trade,
      hyperliquidData?.trades ?? {},
      hyperliquidData?.remainingFills ?? {}
    )
  }, [isHyperliquid, trade, hyperliquidData?.trades, hyperliquidData?.remainingFills, data?.pages])

  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(20).fill({}) as TradeAction[]
    }

    return tableData
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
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
    getScrollElement: () => containerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectl´´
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
                      header.id === "Price" ||
                      header.id === "Coll. Delta" ||
                      header.id === "Market Price" ||
                      header.id === "Fees" ||
                      header.id === "Leverage",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <div
        ref={containerRef}
        onScroll={onScroll}
        className="custom-scrollbar relative size-full overflow-auto"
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
                            cell.column.id === "Market Price" ||
                            cell.column.id === "Price" ||
                            cell.column.id === "Fees" ||
                            cell.column.id === "Leverage",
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

        {isFetching && !isHyperliquid && (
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
