import { createColumnHelper } from "@tanstack/react-table"

import { Holder } from "node_modules/@shotgun/hooks/src/trade/useTopHoldersQuery"

import { Cell } from "~/components/tableCells"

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
    cell: () => <p className="text-red-500">0</p>,
  }),
  columnHelper.display({
    header: "Sold",
    cell: () => <p className="text-red-500">0</p>,
  }),
  columnHelper.display({
    header: "TXs",
    cell: () => <p className="text-red-500">0</p>,
  }),
  columnHelper.display({
    header: "Remaining",
    cell: () => <p className="text-red-500">0</p>,
  }),
]
