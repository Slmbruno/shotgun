"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"
import CopyTradeCell from "~/components/tableCells/CopyTradeCell"

import { Spot } from "@shotgun/types/spot"
import { getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<Spot>()

export const columns = [
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <AccountCell data={row.original} size={32} />,
  }),

  columnHelper.display({
    header: "Avg. Order",
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.avg_buy_amount} />,
  }),
  columnHelper.display({
    header: "Trades",
    cell: ({ row }) => <p>{formatAmount(row.original.total_trades, { decimals: 0 })}</p>,
  }),
  columnHelper.accessor("last_trade", {
    id: "last_action_timestamp",
    header: "Last Trade",
    cell: ({ row }) => (
      <p>
        {row.original.last_trade ? getTimeDifference(row.original.last_trade) + " ago" : "--/--"}
      </p>
    ),
  }),
  columnHelper.accessor("win_rate", {
    header: "Win Rate",
    cell: ({ row }) => (
      <Cell percentage colorCoded={false} value={row.original.win_rate} decimals={2} />
    ),
  }),
  columnHelper.accessor("roi", {
    header: "ROI",
    cell: ({ row }) => <Cell value={row.original.roi} percentage signed decimals={2} />,
  }),
  columnHelper.accessor("pnl", {
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.pnl} signed />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => <CopyTradeCell data={row.original} />,
  }),
]
