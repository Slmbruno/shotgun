"use client"

import { createColumnHelper } from "@tanstack/react-table"

import CopyTraderButton from "~/app/traders/[traderAddress]/_components/CopyTraderButton"
import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"

import { formatAmount } from "~/utils/format"
import { Spot } from "../../types"

const columnHelper = createColumnHelper<Spot>()

export const columns = [
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <AccountCell data={row.original as any} />,
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({ row }) => <Cell value={row.original.realized_pnl} />,
  }),
  columnHelper.display({
    header: "Realized ROI",
    cell: ({ row }) => <Cell value={row.original.realized_roi} percentage />,
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({ row }) => <Cell value={row.original.unrealized_pnl} />,
  }),
  columnHelper.display({
    header: "Unrealized ROI",
    cell: ({ row }) => <Cell value={row.original.unrealized_roi} percentage />,
  }),

  columnHelper.display({
    header: "Avg. Order",
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.average_order} />,
  }),

  columnHelper.display({
    header: "Trades",
    cell: ({ row }) => <p>{formatAmount(row.original.orders)}</p>,
  }),

  columnHelper.display({
    header: "Win Rate",
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.win_rate} />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => <CopyTraderButton data={row.original} icon={false} />,
  }),
]
