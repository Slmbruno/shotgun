import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"

import { Holder } from "@shotgun/types/trending"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import RemainingCell from "./RemainingCell"

const columnHelper = createColumnHelper<Holder>()

export const columns = [
  columnHelper.display({
    id: "Rank",
    cell: ({ row }) => <p>{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <p>{formatAddress(row.original.address, 3)}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Bought",
    cell: ({ row }) => (
      <div>
        <p>{formatAmount(row.original.bought_usd, { abbreviate: true })}</p>
        <p>{formatAmount(row.original.bought, { abbreviate: true })}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sold",
    cell: ({ row }) => (
      <div>
        <p>{formatAmount(row.original.sold_usd, { abbreviate: true })}</p>
        <p>{formatAmount(row.original.sold, { abbreviate: true })}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "TXs",
    cell: ({ row }) => <p>{formatAmount(row.original.txns, { abbreviate: true, decimals: 0 })}</p>,
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.pnl} precision={2} />,
  }),
  columnHelper.display({
    header: "Remaining",
    cell: ({ row }) => <RemainingCell row={row.original} />,
  }),
]
