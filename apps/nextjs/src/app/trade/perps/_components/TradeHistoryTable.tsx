import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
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

import { cn } from "@shotgun/utils"

import { env } from "~/env"
import { getAssetLogoHyperliquid } from "../utils"

const columnHelper = createColumnHelper<hl.WsUserFills["fills"][number] & { tradeValue: number }>()

export default function TradeHistoryTable({ data }: { data?: hl.WsUserFills | null }) {
  const router = useRouter()

  const { formatCurrency } = useCurrencyFormatter()

  const parsedData = useMemo(() => {
    return (
      data?.fills.map((entry) => {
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
        header: "Date",
        cell: ({ row }) => (
          <div className="flex items-center gap-x-2">
            <div className="text-foreground-tertiary text-xs">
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
              <div className="font-medium group-hover:underline">{row.original.coin}</div>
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
        cell: ({ row }) => {
          return (
            <p
              className={cn(
                Number(row.original.closedPnl) === 0
                  ? "text-foreground-tertiary"
                  : Number(row.original.closedPnl) > 0
                    ? "text-positive"
                    : "text-destructive"
              )}
            >
              {formatCurrency(row.original.closedPnl, { precision: 2 })}
            </p>
          )
        },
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
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <HeaderTableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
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
            <TableRow
              key={row.id}
              className="group cursor-pointer"
              onClick={(e) => handleClick(e, row.original.coin)}
              onMouseUp={(e) => onMouseUp(e, row.original.coin)}
            >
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
