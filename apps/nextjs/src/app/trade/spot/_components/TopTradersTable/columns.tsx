import { createColumnHelper } from "@tanstack/react-table"
import { Filter, Star } from "lucide-react"

import { Cell } from "~/components/tableCells"
import { Button } from "~/components/ui"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { TopTraderWithTokenInfo } from "."
import RemainingCell from "../Cells/RemainingCell"

const columnHelper = createColumnHelper<TopTraderWithTokenInfo>()

export const columns = [
  columnHelper.display({
    id: "Rank",
    cell: ({ row }) => <p>{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Star className="size-4" />
        <p>{formatAddress(row.original.wallet_address)}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Cell value={row.original.pnl} precision={2} />
        <Cell value={row.original.pnl} precision={2} percentage />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Bought",
    cell: ({ row }) => (
      <div>
        <Cell value={row.original.bought} colorCoded={false} className="text-red-500" />
        <p className="text-muted-foreground">
          {formatAmount(row.original.bought, { abbreviate: true })}{" "}
          {row.original.tokenInfo?.metadata.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sold",
    cell: ({ row }) => (
      <div>
        <Cell value={row.original.sold} colorCoded={false} className="text-red-500" />
        <p className="text-muted-foreground">
          {formatAmount(row.original.sold, { abbreviate: true })}{" "}
          {row.original.tokenInfo?.metadata.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "TXs",
    cell: ({ row }) => (
      <p className="text-muted-foreground">
        <span className="text-positive-foreground">{row.original.buys}</span>/
        <span className="text-destructive-foreground">{row.original.sells}</span>
      </p>
    ),
  }),

  columnHelper.display({
    header: "Remaining",
    cell: ({ row }) => <RemainingCell data={row.original} />,
  }),
  columnHelper.display({
    id: "Actions",
    cell: () => (
      <div className="flex items-center gap-2">
        <Button size="sm" className="text-red-500">
          CopyTrade
        </Button>

        <Button variant="ghost" size="icon">
          <Filter className="size-4 stroke-red-500" />
        </Button>
      </div>
    ),
  }),
]
