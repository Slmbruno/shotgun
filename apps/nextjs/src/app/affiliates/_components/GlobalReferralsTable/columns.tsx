import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"

import { ReferralStats } from "@shotgun/types/affiliates"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<ReferralStats>()

export const columns = [
  columnHelper.display({
    header: "#",
    cell: ({ row }) => <p className="text-foreground-tertiary">{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Referrer",
    cell: ({ row }) => <p>{row.original.affiliate_code}</p>,
  }),
  columnHelper.display({
    header: "Users Registered",
    cell: ({ row }) => <p>{formatAmount(row.original.users_registered, { decimals: 0 })}</p>,
  }),
  columnHelper.display({
    header: "Total Trades",
    cell: ({ row }) => <p>{formatAmount(row.original.total_orders, { decimals: 0 })}</p>,
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => <Cell value={row.original.total_volume} colorCoded={false} currency="sol" />,
  }),
  columnHelper.display({
    header: "Earnings",
    cell: ({ row }) => <Cell value={row.original.total_fees} currency="sol" />,
  }),
]
