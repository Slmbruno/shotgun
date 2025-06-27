import React, { useMemo } from "react"
import * as hl from "@nktkas/hyperliquid"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { formatDistanceToNow } from "date-fns"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Badge } from "~/components/ui/Badge"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table-v2"

import { env } from "~/env"
import { getAssetLogoHyperliquid } from "../utils"

const STATIC_ARRAY: hl.WsUserFills["fills"] = []

const columnHelper = createColumnHelper<hl.WsUserFills["fills"][number]>()

export default function TradeHistoryTable({ data }: { data?: hl.WsUserFills }) {
  const { formatCurrency } = useCurrencyFormatter()

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("time", {
        header: "Date",
        cell: ({ row }) => (
          <div className="flex items-center gap-x-2">
            <div className="text-muted-foreground text-xs">
              {formatDistanceToNow(row.original.time)}
            </div>
          </div>
        ),
      }),
      columnHelper.accessor("coin", {
        header: "Asset",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-x-2">
              <img src={getAssetLogoHyperliquid(row.original.coin)} className="h-5 w-5" />
              <div className="font-medium">{row.original.coin}</div>
            </div>
          )
        },
      }),
      columnHelper.accessor("side", {
        header: "Type",
        cell: ({ row }) => {
          return (
            <Badge
              className="inline-flex font-semibold uppercase"
              variant={row.original.side === "A" ? "destructive" : "positive"}
            >
              {row.original.side === "A" ? "Buy" : "Sell"}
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
    ]
  }, [formatCurrency])

  const table = useReactTable({
    data: data?.fills ?? STATIC_ARRAY,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: env.NODE_ENV === "development",
  })

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <HeaderTableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                className="table-cell"
                key={header.id}
                header={header}
                onSortClick={header.column.getToggleSortingHandler()}
              />
            ))}
          </HeaderTableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableFallback colSpan={columns.length} />
        )}
      </TableBody>
    </Table>
  )
}
