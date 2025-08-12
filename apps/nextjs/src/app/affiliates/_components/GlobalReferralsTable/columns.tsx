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
    cell: ({ row }) => <p>{row.original.users_registered}</p>,
  }),
  columnHelper.display({
    header: "Total Trades",
    cell: ({ row }) => <p>{row.original.total_orders}</p>,
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => <Cell value={row.original.total_volume} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Earnings",
    cell: ({ row }) => (
      <p>{formatAmount(row.original.total_fees, { decimals: 0, abbreviate: true })}</p>
    ),
  }),
]
