import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import VolumeCell from "~/components/tableCells/VolumeCell"

import { UserReferralStats } from "@shotgun/types/affiliates"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<UserReferralStats>()

export const columns = [
  columnHelper.display({
    header: "Referrer",
    cell: ({ row }) => <p>{row.original.affiliate_code}</p>,
  }),
  columnHelper.display({
    header: "Tier",
    cell: ({ row }) => <p>{row.original.tier}</p>,
  }),
  columnHelper.display({
    header: "Date Registered",
    // cell: ({ row }) => <DateCell timestamp={Number(row.original.date_registered)} />,
  }),
  columnHelper.display({
    header: "Users",
    cell: ({ row }) => <p>{formatAmount(row.original.user_registered, { decimals: 0 })}</p>,
  }),

  columnHelper.display({
    header: "Trades",
    cell: ({ row }) => <p>{formatAmount(row.original.total_orders, { decimals: 0 })}</p>,
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => <VolumeCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Points",
    cell: ({ row }) => <Cell value={row.original.total_fees} />,
  }),
]
