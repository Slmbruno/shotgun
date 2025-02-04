"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { TraderRank } from "../../../../../(_qa-testing)/trader-leaderboard/_hooks/useTraderRankQuery"

import UserAvatar from "../../../_components/UserAvatar"
import { Cell } from "~/components/tableCells"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TraderRank>()

export const columns = [
  columnHelper.display({
    id: "position",
    header: "#",
    cell: ({ row }) => <p>{row.original.position}</p>,
  }),
  columnHelper.display({
    id: "wallet_address",
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <UserAvatar size={16} address={row.original.wallet_address} hasOpenTrade={false} />
        <p>{formatAddress(row.original.wallet_address, 3)}</p>
        <CopyButton text={row.original.wallet_address} size={12} />
      </div>
    ),
  }),
  columnHelper.display({
    id: "currency_value",
    header: "Value",
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.value} />,
  }),
  columnHelper.display({
    id: "percentage_value",
    header: "Value",
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.value} />,
  }),
]
