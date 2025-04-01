"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"
import CopyTradeCell from "~/components/tableCells/CopyTradeCell"
import FavoritesCell from "~/components/tableCells/FavoritesCell"

import { statsKeysLabelMap, TraderStats } from "@shotgun/types"

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    id: "Favorites",
    cell: ({ row }) => <FavoritesCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <AccountCell data={row.original} />,
  }),
  columnHelper.accessor("pnl", {
    header: statsKeysLabelMap.pnl,
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.accessor("roi", {
    header: statsKeysLabelMap.roi,
    cell: ({ row }) => <Cell percentage value={row.original.roi} />,
  }),
  columnHelper.accessor("avg_volume", {
    header: statsKeysLabelMap.avg_volume,
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.avg_volume} />,
  }),
  columnHelper.accessor("trade_count", {
    header: statsKeysLabelMap.trade_count,
    cell: ({ row }) => <p className="text-muted-foreground">{row.original.trade_count}</p>,
  }),
  columnHelper.accessor("win_rate", {
    header: statsKeysLabelMap.win_rate,
    cell: ({ row }) => (
      <Cell
        percentage
        colorCoded={false}
        value={row.original.win_rate}
        decimals={1}
        className="!text-muted-foreground"
      />
    ),
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => <CopyTradeCell data={row.original} />,
  }),
]
