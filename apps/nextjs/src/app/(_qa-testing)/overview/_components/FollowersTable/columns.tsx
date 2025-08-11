import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"

import { TraderStats } from "@shotgun/types"

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    header: "#",
    cell: ({ row }) => <p className="text-foreground-tertiary">{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <AccountCell data={row.original} size={16} />,
  }),
  columnHelper.display({
    header: "Followers",
    cell: ({ row }) => <p>{row.original.number_followers}</p>,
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
    header: "Win Rate",
    cell: ({ row }) => <Cell value={row.original.win_rate} percentage colorCoded={false} />,
  }),
]
