import { createColumnHelper } from "@tanstack/react-table"
import { Filter } from "lucide-react"

import { Cell } from "~/components/tableCells"
import { Button } from "~/components/ui"

import { TopTrader } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"

import SpotTraderCell from "../AllTradesTable/SpotTraderCell"
import RemainingCell from "../HoldersTable/RemainingCell"

const columnHelper = createColumnHelper<TopTrader>()

export const columns = [
  columnHelper.display({
    id: "Rank",
    cell: ({ row }) => <p className="text-foreground-tertiary">{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <SpotTraderCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Bought",
    cell: ({ row }) => (
      <div>
        <Cell value={row.original.bought_usd} colorCoded={false} />
        <p className="text-foreground-tertiary">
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
        <Cell value={row.original.sold_usd} colorCoded={false} />
        <p className="text-foreground-tertiary">
          {formatAmount(row.original.sold, { abbreviate: true })}{" "}
          {row.original.tokenInfo?.metadata.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "TXs",
    cell: ({ row }) => (
      <p className="text-border">
        <span className="text-primary-green">{row.original.buys}</span>/
        <span className="text-primary-red">{row.original.sells}</span>
      </p>
    ),
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Cell value={row.original.pnl} precision={2} />
        <Cell value={row.original.roi} precision={2} percentage />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Remaining",
    cell: ({ row }) => <RemainingCell row={row.original} />,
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
