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

import { env } from "~/env"
import { getAssetLogoHyperliquid } from "../utils"

type UserFundings = hl.WsUserFundings["fundings"]

const STATIC_ARRAY: UserFundings = []

const columnHelper = createColumnHelper<UserFundings[number]>()

export default function FundingHistoryTable({ data }: { data?: UserFundings }) {
  const router = useRouter()

  const { formatCurrency } = useCurrencyFormatter()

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
      columnHelper.accessor("szi", {
        header: "Size",
        cell: ({ row }) => {
          return (
            <div>
              {row.original.szi} {row.original.coin}
            </div>
          )
        },
      }),
      columnHelper.display({
        header: "Position Side",
        cell: ({ row }) => {
          return (
            <Badge
              className="inline-flex font-semibold uppercase"
              variant={Number(row.original.szi) > 0 ? "positive" : "destructive"}
            >
              {Number(row.original.szi) > 0 ? "Long" : "Short"}
            </Badge>
          )
        },
      }),
      columnHelper.accessor("usdc", {
        header: "Payment",
        cell: ({ row }) => {
          return (
            <div>
              {formatCurrency(row.original.usdc, {
                precision: 2,
              })}
            </div>
          )
        },
      }),
      columnHelper.accessor("nSamples", {
        header: "Rate",
        cell: ({ row }) => {
          return <div>{(Number(row.original.fundingRate) * 100).toPrecision(2)}%</div>
        },
      }),
    ]
  }, [formatCurrency])

  const table = useReactTable({
    data: data ?? STATIC_ARRAY,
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
