import { createColumnHelper } from "@tanstack/react-table"
import { Filter } from "lucide-react"

import { Holder } from "node_modules/@shotgun/hooks/src/trade/useTopHoldersQuery"

import { Cell } from "~/components/tableCells"
import { Button } from "~/components/ui"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<Holder>()

export const columns = [
  columnHelper.display({
    header: "Rank",
    cell: ({ row }) => <p>{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <p>{formatAddress(row.original.wallet_address)}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "% Owned",
    cell: ({ row }) => (
      <Cell value={row.original.percentage} colorCoded={false} precision={2} percentage />
    ),
  }),
  columnHelper.display({
    header: "Token Amount",
    cell: ({ row }) => <p>{formatAmount(row.original.amount, { abbreviate: true })}</p>,
  }),
  columnHelper.display({
    header: "Bought",
    cell: () => <></>,
  }),
  columnHelper.display({
    header: "Sold",
    cell: () => <></>,
  }),
  columnHelper.display({
    header: "TXs",
    cell: () => <></>,
  }),
  columnHelper.display({
    header: "Remaining",
    cell: () => <></>,
  }),
  columnHelper.display({
    id: "Actions",
    cell: () => (
      <div>
        <Button size="sm">CopyTrade</Button>

        <Button variant="ghost" size="icon">
          <Filter className="stroke-muted-foreground size-4" />
        </Button>
      </div>
    ),
  }),
]
