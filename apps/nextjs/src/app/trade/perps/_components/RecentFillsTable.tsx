import React, { useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import * as hl from "@nktkas/hyperliquid"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { AgeCell, AgeHeader } from "~/components/AgeCell"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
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

import { env } from "~/env"
import { getAssetLogoHyperliquid } from "../utils"

const columnHelper = createColumnHelper<hl.Fill & { tradeValue: number }>()

const getClassName = () => {
  return cn("flex-1")
}

function RecentFillsTable({ data }: { data?: hl.Fill[] | null }) {
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)
  const { formatCurrency } = useCurrencyFormatter()

  const parsedData = useMemo(() => {
    return (
      data?.map((entry) => {
        return {
          ...entry,
          tradeValue: Number(entry.sz) * Number(entry.px),
        }
      }) ?? []
    )
  }, [data])

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("time", {
        header: () => <AgeHeader tableId="recent-fills-table" />,
        enableSorting: true,
        cell: ({ row }) => (
          <AgeCell timestamp={row.original.time / 1000} tableId="recent-fills-table" />
        ),
      }),
      columnHelper.accessor("coin", {
        header: "Asset",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-x-2">
              <Image src={getAssetLogoHyperliquid(row.original.coin)} className="h-5 w-5" />
              <div className="font-medium group-hover:underline">{row.original.coin}</div>
            </div>
          )
        },
      }),
      columnHelper.accessor("side", {
        header: "Type",
        cell: ({ row }) => {
          const isLong = row.original.dir === "Open Long" || row.original.dir === "Close Long"
          const isShort = row.original.dir === "Open Short" || row.original.dir === "Close Short"

          return (
            <Badge
              className="inline-flex font-semibold uppercase"
              variant={isLong ? "positive" : isShort ? "destructive" : "secondary"}
            >
              {row.original.dir}
            </Badge>
          )
        },
      }),
      columnHelper.accessor("sz", {
        header: "Size",
        cell: ({ row }) => {
          return (
            <div>
              {row.original.sz} {row.original.coin}
            </div>
          )
        },
      }),
      columnHelper.accessor("px", {
        header: "Price",
        cell: ({ row }) => {
          return formatCurrency(row.original.px)
        },
      }),
      columnHelper.accessor("tradeValue", {
        header: "Trade Value",
        cell: ({ row }) => {
          return formatCurrency(row.original.tradeValue)
        },
      }),
      columnHelper.accessor("fee", {
        header: "Fee",
        cell: ({ row }) => {
          return formatCurrency(row.original.fee, { precision: 2 })
        },
      }),
      columnHelper.accessor("closedPnl", {
        header: "Close PnL",
        cell: ({ row }) => <Cell value={row.original.closedPnl} precision={2} signed />,
      }),
    ]
  }, [formatCurrency])

  const table = useReactTable({
    data: parsedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: [{ id: "time", desc: true }],
    },
    debugTable: env.NODE_ENV === "development",
  })

  const { rows } = table.getRowModel()

  // Important: Keep the row virtualizer in the lowest component possible to avoid unnecessary re-renders.
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 52, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => containerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 5,
  })

  const onMouseUp = (event: React.MouseEvent, coin: string) => {
    if (event.button === 1) {
      window.open(`/trade/perps?asset=${coin}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, coin: string) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/trade/perps?asset=${coin}`, "_blank")
    } else {
      router.push(`/trade/perps?asset=${coin}`)
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={getClassName()}
                  onSortClick={() => header.column.getToggleSortingHandler()}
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
                      className={cn("group absolute cursor-pointer border-none!", {
                        "bg-border-subtle/20": virtualRow.index % 2 !== 0,
                      })}
                      style={{ transform: `translateY(${virtualRow.start}px)` }}
                      onClick={(e) => handleClick(e, row.original.coin)}
                      onMouseUp={(e) => onMouseUp(e, row.original.coin)}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className={getClassName()}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableBodyRow>
                  )
                })
              ) : (
                <TableFallback text="No Fills Found" />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
      </Table>
    </>
  )
}
export default React.memo(RecentFillsTable)
