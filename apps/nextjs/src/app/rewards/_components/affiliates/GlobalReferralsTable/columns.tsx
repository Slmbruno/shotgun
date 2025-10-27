import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"

import { ReferralStats } from "@shotgun/types/affiliates"
import { formatAmount } from "@shotgun/utils/format"

import IndexCell from "../MyReferralsTable/IndexCell"

const columnHelper = createColumnHelper<ReferralStats>()

export const columns = [
  columnHelper.display({
    header: "#",
    cell: ({ row }) => <IndexCell index={row.index + 1} />,
  }),
  columnHelper.display({
    header: "Referrer",
    cell: ({ row }) => <p>{row.original.affiliate_code}</p>,
  }),
  columnHelper.display({
    header: "Users Registered",
    cell: ({ row }) => <p>{formatAmount(row.original.users_registered)}</p>,
  }),
  columnHelper.display({
    header: "Referral Trades",
    cell: ({ row }) => <p>{formatAmount(row.original.total_orders)}</p>,
  }),
  columnHelper.display({
    header: "Referral Volume",
    cell: ({ row }) => <Cell value={row.original.total_volume} colorCoded={false} currency="sol" />,
  }),
  columnHelper.display({
    header: "Earnings",
    cell: ({ row }) => <Cell value={row.original.total_fees} currency="sol" />,
  }),
]
