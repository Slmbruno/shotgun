"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"
import CopyTradeCell from "~/components/tableCells/CopyTradeCell"

import { statsKeysLabelMap, TraderStats } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <AccountCell data={row.original} size={32} />,
  }),
  columnHelper.accessor("avg_volume", {
    header: statsKeysLabelMap.avg_volume,
    cell: ({ row }) => (
      <Cell colorCoded={false} value={row.original.avg_volume} className="text-muted-foreground" />
    ),
  }),
  columnHelper.accessor("trade_count", {
    header: statsKeysLabelMap.trade_count,
    cell: ({ row }) => <p className="text-muted-foreground">{row.original.trade_count}</p>,
  }),
  columnHelper.accessor("last_closed_trade", {
    id: "Last Trade",
    header: "Last Trade",
    cell: ({ row }) => (
      <p className="text-muted-foreground">
        {row.original.last_closed_trade
          ? getTimeDifference(row.original.last_closed_trade)
          : "--/--"}
      </p>
    ),
  }),
  columnHelper.accessor("win_loss_ratio", {
    header: statsKeysLabelMap.win_loss_ratio,
    cell: ({ row }) => (
      <div>
        <div className="flex gap-1">
          <p>LONG</p>
          <Cell percentage value={row.original.win_loss_ratio} colorCoded={false} decimals={0} />
        </div>

        <div className="bg-input flex h-0.5 w-full rounded-full">
          {row.original.win_loss_ratio && (
            <div
              className="bg-primary h-full rounded-l-full"
              style={{ width: `${row.original.win_loss_ratio}%` }}
            />
          )}

          {row.original.win_loss_ratio && (
            <div
              className="bg-destructive-foreground ml-auto h-full rounded-r-full"
              style={{ width: `${100 - row.original.win_loss_ratio}%` }}
            />
          )}
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("win_rate", {
    header: statsKeysLabelMap.win_rate,
    cell: ({ row }) => (
      <Cell
        percentage
        colorCoded={false}
        value={row.original.win_rate}
        decimals={1}
        className="font-semibold"
      />
    ),
  }),
  columnHelper.accessor("roi", {
    header: statsKeysLabelMap.roi,
    cell: ({ row }) => <Cell percentage value={row.original.roi} />,
  }),
  columnHelper.accessor("pnl", {
    header: statsKeysLabelMap.pnl,
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => <CopyTradeCell data={row.original} />,
  }),
]
