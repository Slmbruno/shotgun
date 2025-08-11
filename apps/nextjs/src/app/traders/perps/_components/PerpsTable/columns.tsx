"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"
import CopyTradeCell from "~/components/tableCells/CopyTradeCell"

import { statsKeysLabelMap, TraderStats } from "@shotgun/types"
import { cn, getTimeDifference } from "@shotgun/utils"

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <AccountCell data={row.original} size={32} />,
  }),
  columnHelper.accessor("avg_volume", {
    header: statsKeysLabelMap.avg_volume,
    cell: ({ row }) => (
      <Cell
        colorCoded={false}
        value={row.original.avg_volume}
        className="text-foreground-tertiary"
      />
    ),
  }),
  columnHelper.accessor("trade_count", {
    header: statsKeysLabelMap.trade_count,
    cell: ({ row }) => <p className="text-foreground-tertiary">{row.original.trade_count}</p>,
  }),
  columnHelper.accessor("last_closed_trade", {
    id: "Last Trade",
    header: "Last Trade",
    cell: ({ row }) => (
      <p className="text-foreground-tertiary">
        {row.original.last_closed_trade
          ? getTimeDifference(row.original.last_closed_trade) + " ago"
          : "--/--"}
      </p>
    ),
  }),
  columnHelper.accessor("long_short_ratio", {
    header: statsKeysLabelMap.long_short_ratio,
    cell: ({ row }) => {
      const longs = row.original.long_positions
      const shorts = row.original.short_positions

      const longPercentage = longs ? (longs / row.original.trade_count) * 100 : 0
      const shortPercentage = shorts ? (shorts / row.original.trade_count) * 100 : 0

      const isLong = longPercentage > shortPercentage

      return (
        <div className="w-full">
          <div className="flex gap-1">
            <p>{isLong ? "LONG" : "SHORT"}</p>
            <Cell
              percentage
              value={isLong ? longPercentage : shortPercentage}
              colorCoded={false}
              decimals={0}
              className="text-foreground-tertiary"
            />
          </div>

          <div className="bg-input flex h-0.5 w-full rounded-full">
            <div
              className={cn("h-full rounded-l-full", isLong ? "bg-primary" : "bg-destructive")}
              style={{ width: `${isLong ? longPercentage : shortPercentage}%` }}
            />
          </div>
        </div>
      )
    },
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
    cell: ({ row }) => <Cell value={row.original.pnl} precision={3} />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => <CopyTradeCell data={row.original} />,
  }),
]
