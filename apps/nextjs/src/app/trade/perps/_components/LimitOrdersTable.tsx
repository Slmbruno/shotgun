import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import * as hl from "@nktkas/hyperliquid"
import { useMutation } from "@tanstack/react-query"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { toast } from "sonner"

import { useExchangeClient } from "../_hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"

import { AgeCell, AgeHeader } from "~/components/AgeCell"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import Button from "~/components/ui/Button"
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
import { useHyperliquidStore } from "../hyperliquid-store"
import { getAssetLogoHyperliquid } from "../utils"

const getClassName = () => {
  return cn("flex-1")
}

const CancelOrderButton = ({ coin, oid }: { coin: string; oid: number }) => {
  const exchangeClientQuery = useExchangeClient()

  const webData2 = useHyperliquidStore((state) => state.webData2)

  const cancelOrderMutation = useMutation({
    mutationFn: async (args: hl.CancelParameters) => {
      if (!exchangeClientQuery.data) {
        return
      }

      const cancelOrderResponse = exchangeClientQuery.data.cancel(args)

      toast.promise(cancelOrderResponse, {
        loading: "Cancelling order...",
        success: "Order cancelled",
        error: "There was an error cancelling the order",
      })

      return cancelOrderResponse
    },
  })

  return (
    <Button
      variant="link"
      size="sm"
      className="text-primary ml-2 px-0"
      onClick={() => {
        const assetIndex = webData2?.meta.universe.findIndex((a) => a.name === coin)

        if (assetIndex === undefined) {
          return
        }

        void cancelOrderMutation.mutate({
          cancels: [
            {
              a: assetIndex,
              o: oid,
            },
          ],
        })
      }}
    >
      Cancel
    </Button>
  )
}

const STATIC_ARRAY: hl.WsWebData2["openOrders"] = []

const columnHelper = createColumnHelper<hl.WsWebData2["openOrders"][number]>()

export default function LimitOrdersTable({ data }: { data?: hl.WsWebData2["openOrders"] }) {
  const router = useRouter()

  const { formatCurrency } = useCurrencyFormatter()

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("timestamp", {
        header: () => <AgeHeader tableId="limit-orders-table" />,
        enableSorting: true,
        cell: ({ row }) => (
          <AgeCell timestamp={row.original.timestamp / 1000} tableId="limit-orders-table" />
        ),
      }),

      columnHelper.accessor("coin", {
        header: "Asset",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-x-2">
              <Image src={getAssetLogoHyperliquid(row.original.coin)} className="size-7" />
              <div className="text-foreground-secondary font-medium group-hover:underline">
                {row.original.coin}
              </div>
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
              variant={row.original.side === "A" ? "positive" : "destructive"}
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
      columnHelper.accessor("limitPx", {
        header: "Price",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.limitPx)}</div>
        },
      }),
      columnHelper.accessor("triggerCondition", {
        header: "Trigger Conditions",
        cell: ({ row }) => {
          return row.original.triggerCondition
        },
      }),
      columnHelper.display({
        header: "Cancel",
        cell: ({ row }) => <CancelOrderButton oid={row.original.oid} coin={row.original.coin} />,
      }),
    ]
  }, [formatCurrency])

  const table = useReactTable({
    data: data ?? STATIC_ARRAY,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: [{ id: "timestamp", desc: true }],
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
        <TableBody>
          <TableBodyContent>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableBodyRow
                  key={row.id}
                  className="group even:bg-border-subtle/20 cursor-pointer border-none!"
                  onClick={(e) => handleClick(e, row.original.coin)}
                  onMouseUp={(e) => onMouseUp(e, row.original.coin)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={getClassName()}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableBodyRow>
              ))
            ) : (
              <TableFallback />
            )}
          </TableBodyContent>
        </TableBody>
      </TableBodyWrapper>
    </Table>
  )
}
