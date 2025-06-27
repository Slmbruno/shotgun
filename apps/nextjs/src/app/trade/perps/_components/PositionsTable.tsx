import React, { useMemo, useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useExchangeClient } from "~/app/trade/perps/_hooks"

import { Badge } from "~/components/ui/Badge"
import Button from "~/components/ui/Button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import Input from "~/components/ui/Input"
import Slider from "~/components/ui/Slider"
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

import {
  formatHyperliquidPrice,
  formatHyperliquidSize,
  getAssetLogoHyperliquid,
} from "~/app/trade/perps/utils"
import { env } from "~/env"
import { ComputedPosition } from "../page.client"

const MarketCloseDialog = ({
  position,
  webData2,
  midPrice,
}: {
  position: hl.AssetPosition["position"]
  webData2?: hl.WsWebData2
  midPrice: string
}) => {
  const maxSizeInputDecimals = 2
  const maxSize = Number(position.positionValue)

  const [amount, setAmount] = useState(maxSize.toFixed(2))

  const exchangeClientQuery = useExchangeClient()

  const isValid = Number(amount) > 0

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="link" className="text-primary px-0">
          Market
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Market Close</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="mb-5">This will attempt to immediately close the position.</p>
          <div>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              suffix="USD"
              placeholder="Size"
            />

            <div className="mt-6 w-full">
              <Slider
                max={maxSize}
                step={maxSize / 50}
                onValueChange={(v) => {
                  if (v[0] === undefined) return

                  setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
                }}
                value={[Number(amount)]}
              />
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              disabled={!isValid}
              onClick={async () => {
                if (!exchangeClientQuery.data || !webData2) {
                  return
                }

                const assetIndex = webData2.meta.universe.findIndex((a) => a.name === position.coin)
                const asset = webData2.meta.universe.find((a) => a.name === position.coin)

                if (!asset) return

                const dir = Number(position.szi) > 0 ? "long" : "short"
                // direction of the cancelation order
                const oppositeDir = dir === "short" ? "long" : "short"

                const size = Number(amount) / Number(midPrice)
                const formattedSize = formatHyperliquidSize(size, asset.szDecimals)

                try {
                  await exchangeClientQuery.data.order({
                    grouping: "na",
                    orders: [
                      {
                        a: assetIndex,
                        // closing should make the opposite direction
                        b: oppositeDir === "long",
                        p:
                          oppositeDir === "long"
                            ? formatHyperliquidPrice(Number(midPrice) * 1.1, asset.szDecimals)
                            : formatHyperliquidPrice(Number(midPrice) * 0.9, asset.szDecimals),
                        r: true, // hyperliquid sets this to true when "cancelling"
                        s: formattedSize,
                        t: {
                          limit: {
                            tif: "FrontendMarket",
                          },
                        },
                      },
                    ],
                  })
                } catch (e) {
                  if (e instanceof Error) {
                    toast.error(e.message)
                  } else {
                    toast.error("There was an error closing the order")
                  }
                }
              }}
            >
              Confirm
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const LimitCloseDialog = ({
  position,
  webData2,
  midPrice,
}: {
  position: hl.AssetPosition["position"]
  webData2?: hl.WsWebData2
  midPrice: string
}) => {
  const maxSizeInputDecimals = 2
  const maxSize = Number(position.positionValue)

  const [price, setPrice] = useState("")
  const [amount, setAmount] = useState(maxSize.toFixed(2))

  const exchangeClientQuery = useExchangeClient()

  const isValid = Number(amount) > 0 && Number(price) > 0

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="link" className="text-primary px-0">
          Limit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Limit Close</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="mb-5">This will attempt to immediately close the position.</p>
          <div>
            <div className="mb-2 flex gap-2">
              <Input
                className="flex-1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price (USD)"
              />
              <Button
                variant="outline"
                onClick={() => {
                  setPrice(midPrice)
                }}
              >
                Mid
              </Button>
            </div>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              suffix="USD"
              placeholder="Size"
            />

            <div className="mt-6 w-full">
              <Slider
                max={maxSize}
                step={maxSize / 50}
                onValueChange={(v) => {
                  if (v[0] === undefined) return

                  setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
                }}
                value={[Number(amount)]}
              />
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              disabled={!isValid}
              onClick={async () => {
                if (!exchangeClientQuery.data || !webData2) {
                  return
                }

                const assetIndex = webData2.meta.universe.findIndex((a) => a.name === position.coin)
                const asset = webData2.meta.universe.find((a) => a.name === position.coin)

                if (!asset) return

                const dir = Number(position.szi) > 0 ? "long" : "short"
                // direction of the cancelation order
                const oppositeDir = dir === "short" ? "long" : "short"

                const size = Number(amount) / Number(midPrice)
                const formattedSize = formatHyperliquidSize(size, asset.szDecimals)

                try {
                  await exchangeClientQuery.data.order({
                    grouping: "na",
                    orders: [
                      {
                        a: assetIndex,
                        // closing should make the opposite direction
                        b: oppositeDir === "long",
                        p: formatHyperliquidPrice(Number(price), asset.szDecimals),
                        r: true, // hyperliquid sets this to true when "cancelling"
                        s: formattedSize,
                        t: {
                          limit: {
                            tif: "Gtc",
                          },
                        },
                      },
                    ],
                  })
                } catch (e) {
                  if (e instanceof Error) {
                    toast.error(e.message)
                  } else {
                    toast.error("There was an error closing the order")
                  }
                }
              }}
            >
              Confirm
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const columnHelper = createColumnHelper<ComputedPosition>()

export default function PositionsTable({
  data,
  allMids,
}: {
  data: ComputedPosition[]
  allMids?: hl.AllMids
}) {
  const { formatCurrency } = useCurrencyFormatter()

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("position.coin", {
        header: "Asset",
        cell: ({ row }) => (
          <div className="flex items-center gap-x-2">
            <img src={getAssetLogoHyperliquid(row.original.position.coin)} className="h-5 w-5" />
            <div>
              <div className="font-medium">{row.original.position.coin}</div>
              <div className="text-muted-foreground medium text-xs">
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
      columnHelper.accessor("position.unrealizedPnl", {
        header: "PNL",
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
        header: "Close",
        cell: ({ row }) => {
          return (
            <div className="flex flex-nowrap items-center gap-x-2">
              <LimitCloseDialog
                position={row.original.position}
                midPrice={allMids?.[row.original.position.coin] ?? "0"}
              />
              <MarketCloseDialog
                position={row.original.position}
                midPrice={allMids?.[row.original.position.coin] ?? "0"}
              />
            </div>
          )
        },
      }),
      columnHelper.display({
        header: "TP/SL",
        cell: ({ row }) => {
          return `${row.original.takeProfit?.triggerPx ?? "--"} / ${row.original.stopLoss?.triggerPx ?? "--"}`
        },
      }),
    ]
  }, [
    // TODO: all mids can be composed inside dialogs wrappers here to avoid re-renders on the whole table
    allMids,
    formatCurrency,
  ])

  const table = useReactTable({
    data,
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
          <TableFallback text="No Trades Found" colSpan={columns.length} />
        )}
      </TableBody>
    </Table>
  )
}
