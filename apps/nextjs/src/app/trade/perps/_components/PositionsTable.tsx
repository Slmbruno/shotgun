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

import { useCurrencyFormatter } from "@shotgun/hooks"

import { ComputedPosition } from "~/app/trade/perps/_components/account-table"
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

import { getAssetLogoHyperliquid } from "~/app/trade/perps/utils"
import { env } from "~/env"
import { useHyperliquidStore } from "../hyperliquid-store"
import LimitCloseDialog from "./LimitCloseDialog"
import MarketCloseDialog from "./MarketCloseDialog"
import TPSLDialog from "./TPSLDialog"

export const PositionActionsContainer = ({
  position,
}: {
  position: hl.AssetPosition["position"]
}) => {
  const allMids = useHyperliquidStore((state) => state.allMids)

  return (
    <div className="flex flex-nowrap items-center gap-x-2">
      <LimitCloseDialog position={position} midPrice={allMids?.[position.coin] ?? "0"} />
      <MarketCloseDialog position={position} midPrice={allMids?.[position.coin] ?? "0"} />
    </div>
  )
}

const columnHelper = createColumnHelper<ComputedPosition>()

export default function PositionsTable({
  data,
  onAssetClick,
}: {
  data: ComputedPosition[]
  onAssetClick?: (asset: string) => void
}) {
  const router = useRouter()
  const { formatCurrency } = useCurrencyFormatter()

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("position.coin", {
        header: "Asset",
        cell: ({ row }) => (
          <div className="flex items-center gap-x-2">
            <img src={getAssetLogoHyperliquid(row.original.position.coin)} className="h-5 w-5" />
            <div>
              {onAssetClick ? (
                <button
                  className="hover:text-foreground/90 cursor-pointer font-medium hover:underline"
                  onClick={() => onAssetClick(row.original.position.coin)}
                >
                  {row.original.position.coin}
                </button>
              ) : (
                <div className="font-medium group-hover:underline">
                  {row.original.position.coin}
                </div>
              )}
              <div className="text-foreground-tertiary medium text-xs">
                {row.original.position.leverage.value}x
              </div>
            </div>
          </div>
        ),
      }),
      columnHelper.display({
        header: "Type",
        cell: ({ row }) => {
          const dir = Number(row.original.position.szi) > 0 ? "long" : "short"

          return (
            <Badge
              className="inline-flex font-semibold uppercase"
              variant={dir === "short" ? "destructive" : "positive"}
            >
              {dir === "short" ? "Short" : "Long"}
            </Badge>
          )
        },
      }),
      columnHelper.accessor("position.szi", {
        header: "Size",
        cell: ({ row }) => {
          return (
            <div>
              {Math.abs(Number(row.original.position.szi))} {row.original.position.coin}
            </div>
          )
        },
      }),
      columnHelper.accessor("position.positionValue", {
        header: "Position Value",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.position.positionValue)}</div>
        },
      }),
      columnHelper.accessor("position.unrealizedPnl", {
        header: "PnL",
        cell: ({ row }) => {
          return (
            <div
              className={cn("p-2", {
                "text-destructive": Number(row.original.position.unrealizedPnl) < 0,
                "text-primary": Number(row.original.position.unrealizedPnl) > 0,
              })}
            >
              {formatCurrency(row.original.position.unrealizedPnl)}
            </div>
          )
        },
      }),
      columnHelper.accessor("position.marginUsed", {
        header: "Margin",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.position.marginUsed)}</div>
        },
      }),
      columnHelper.accessor("position.entryPx", {
        header: "Entry Price",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.position.entryPx)}</div>
        },
      }),
      columnHelper.accessor("markPrice", {
        header: "Mark Price",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.markPrice)}</div>
        },
      }),
      columnHelper.accessor("position.liquidationPx", {
        header: "Liq. Price",
        cell: ({ row }) => {
          return (
            <div>
              {row.original.position.liquidationPx
                ? formatCurrency(row.original.position.liquidationPx)
                : "N/A"}
            </div>
          )
        },
      }),
      columnHelper.display({
        header: "TP/SL",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-1">
              {row.original.takeProfit?.triggerPx ?? "--"} /{" "}
              {row.original.stopLoss?.triggerPx ?? "--"}
              <TPSLDialog
                position={row.original.position}
                markPrice={row.original.markPrice}
                takeProfit={row.original.takeProfit}
                stopLoss={row.original.stopLoss}
              />
            </div>
          )
        },
      }),
      columnHelper.display({
        header: "Close",
        cell: ({ row }) => {
          return <PositionActionsContainer position={row.original.position} />
        },
      }),
    ]
  }, [formatCurrency, onAssetClick])

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: [{ id: "position_positionValue", desc: true }],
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
              onClick={(e) => handleClick(e, row.original.position.coin)}
              onMouseUp={(e) => onMouseUp(e, row.original.position.coin)}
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
