"use client"

import { createColumnHelper } from "@tanstack/react-table"

import QuickCopySheet from "~/app/traders/[traderAddress]/_components/QuickCopySheet"
import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"
import { Button } from "~/components/ui"

import { Spot } from "../../types"

const columnHelper = createColumnHelper<Spot>()

export const columns = [
  columnHelper.display({
    header: "Trader",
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
    cell: ({ row }) => <p>{row.original.orders}</p>,
  }),

  columnHelper.display({
    header: "Win Rate",
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.win_rate} />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({}) => (
      <QuickCopySheet>
        <Button className="gap-2" size="sm">
          COPY TRADER
        </Button>
      </QuickCopySheet>
    ),
  }),
]

if (process.env.NEXT_PUBLIC_DEV_ENV === "true") {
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
