"use client"

import { createColumnHelper } from "@tanstack/react-table"

import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"
import { Cell } from "~/components/tableCells"
import CopyTradeCell from "~/components/tableCells/CopyTradeCell"
import FavoritesCell from "~/components/tableCells/FavoritesCell"
import CopyButton from "~/components/ui/CopyButton"

import { Spot } from "@shotgun/types/spot"
import { formatAddress } from "@shotgun/utils/format"

import { getTraderTag } from "~/app/(traders)/perps/[address]/utils"

const columnHelper = createColumnHelper<Spot>()

export const columns = [
  columnHelper.display({
    id: "Favorites",
    cell: ({ row }) => <FavoritesCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Trader Address",
    cell: ({ row }) => (
      <div className="relative flex items-center gap-3">
        <UserAvatar address={row.original.wallet_address} hasOpenTrade={false} />

        <div className="flex items-center gap-1 lg:gap-2">
          <p>{formatAddress(row.original.wallet_address, 3)}</p>

          <p>{getTraderTag(row.original.avg_order)}</p>

          <CopyButton text={row.original.wallet_address} size={12} />
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("pnl", {
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.accessor("roi", {
    header: "ROI",
    cell: ({ row }) => <Cell value={row.original.roi} percentage />,
  }),
  columnHelper.display({
    header: "Unrealized ROI",
    cell: ({ row }) => <Cell value={row.original.roi} percentage />,
  }),
  columnHelper.display({
    header: "Avg. Order",
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.avg_order} />,
  }),
  columnHelper.display({
    header: "Trades",
    cell: ({ row }) => <p>{row.original.total_trades}</p>,
  }),
  columnHelper.accessor("win_rate", {
    header: "Win Rate",
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.win_rate} />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => <CopyTradeCell data={row.original} />,
  }),
]
