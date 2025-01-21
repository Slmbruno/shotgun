"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"
import CopyTradeCell from "~/components/tableCells/CopyTradeCell"
import FavoritesCell from "~/components/tableCells/FavoritesCell"

import { env } from "~/env"
import { Spot } from "../../types"

const columnHelper = createColumnHelper<Spot>()

export const columns = [
  columnHelper.display({
    id: "Favorites",
    cell: ({ row }) => <FavoritesCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Trader Address",
    cell: ({ row }) => <AccountCell data={row.original as any} />,
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.display({
    header: "ROI",
    cell: ({ row }) => <Cell value={row.original.roi} percentage />,
  }),

  columnHelper.display({
    header: "Avg. Order",
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.avg_order} />,
  }),
  columnHelper.display({
    header: "Trades",
    cell: ({ row }) => <p>{row.original.total_trades}</p>,
  }),
  columnHelper.display({
    header: "Win Rate",
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.win_rate} />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => <CopyTradeCell data={row.original} />,
  }),
]

if (env.NEXT_PUBLIC_DEV_ENV === "true") {
  columns.push(
    ...[
      columnHelper.display({
        header: "Unrealized PnL",
        cell: ({ row }) => <Cell value={row.original.pnl} />,
      }),
      columnHelper.display({
        header: "Unrealized ROI",
        cell: ({ row }) => <Cell value={row.original.roi} percentage />,
      }),
    ]
  )
}
