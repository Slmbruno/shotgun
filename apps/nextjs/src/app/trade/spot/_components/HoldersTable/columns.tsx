import { createColumnHelper } from "@tanstack/react-table"
import { Droplets, Star } from "lucide-react"

import { Cell } from "~/components/tableCells"

import { TopTrader } from "@shotgun/types/trending"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import RemainingCell from "./RemainingCell"

const columnHelper = createColumnHelper<TopTrader>()

export const columns = [
  columnHelper.display({
    id: "Rank",
    cell: ({ row }) => <p>{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        {row.original.tag ? (
          <>
            <Droplets className="size-3 stroke-blue-400" />
            <p className="text-muted-foreground">{row.original.tag}</p>
          </>
        ) : (
          <>
            <Star className="size-3" />
            <p>{formatAddress(row.original.address, 3)}</p>
          </>
        )}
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
