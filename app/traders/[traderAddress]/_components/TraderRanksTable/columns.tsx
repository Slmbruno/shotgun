"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { TraderRank } from "../../hooks/useTraderRankQuery"

import UserAvatar from "~/app/traders/components/UserAvatar"
import { Cell } from "~/components/tableCells"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress } from "~/utils/format"

const columnHelper = createColumnHelper<TraderRank>()

export const columns = [
  columnHelper.display({
    id: "position",
    cell: ({ row }) => <p>{row.original.position}</p>,
  }),
  columnHelper.display({
    id: "wallet_address",
    cell: ({ row }) => (
      <div className="ml-4 flex flex-1 items-center gap-2">
        <UserAvatar size={16} address={row.original.wallet_address} hasOpenTrade={false} />
        <p>{formatAddress(row.original.wallet_address, 3)}</p>
        <CopyButton text={row.original.wallet_address} size={12} />
      </div>
    ),
  }),
  columnHelper.display({
    id: "value",
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.value} />,
  }),
]
