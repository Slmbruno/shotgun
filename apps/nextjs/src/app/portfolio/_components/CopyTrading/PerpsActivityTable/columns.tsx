import { createColumnHelper } from "@tanstack/react-table"
import { Circle, Skull, X } from "lucide-react"

import OrdersSizeCell from "~/app/(_qa-testing)/orders/_components/OrdersTable/OrdersSizeCell"
import Identicon from "~/components/Identicon"
import { Cell, EntryCell, LiquidationCell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { Trade, TradeStatus } from "@shotgun/types"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: "CopyTrading Wallets",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.wallet_address} size={32} />
        <div>
          <p>{formatAddress(row.original.wallet_address)}</p>
          <div className="flex items-center gap-1">
            <p className="text-foreground-tertiary">{formatAddress(row.original.wallet_address)}</p>
            <CopyButton text={row.original.wallet_address} size={12} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Order",
    cell: ({ row }) => (
      <Badge
        className={cn(
          row.original.is_long
            ? "bg-positive/10 text-positive"
            : "bg-destructive/10 text-destructive"
        )}
      >
        {row.original.is_long ? "LONG" : "SHORT"}
      </Badge>
    ),
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge className="gap-2 bg-white/[0.08] text-xs capitalize">
        {row.original.status === TradeStatus.OPEN ? (
          <Circle className="size-3" />
        ) : (
          <X className="size-3" />
        )}
        {row.original.status.toLowerCase()}
      </Badge>
    ),
  }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell trade={row.original} />,
  }),
  columnHelper.accessor("size", {
    header: "Size",
    cell: ({ row }) => <OrdersSizeCell data={row.original} />,
  }),
  columnHelper.accessor("leverage", {
    header: "Leverage",
    cell: ({ row }) => <p>{row.original.leverage?.toFixed(1)}x</p>,
  }),
  columnHelper.display({
    header: "Liq. Price",
    cell: ({ row }) => <LiquidationCell data={row.original} />,
  }),

  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => (
      <div className="flex items-center gap-1 lg:gap-3">
        {row.original.status === TradeStatus.LIQUIDATED && (
          <Skull size={8} className="stroke-destructive size-3 lg:size-4" />
        )}
        <Cell value={row.original.realised_pnl || row.original.unrealised_pnl} />
      </div>
    ),
  }),

  columnHelper.accessor("open_block_time", {
    header: "Time",
    enableSorting: true,
    cell: ({ row }) => (
      <p className="text-foreground-tertiary">
        {getTimeDifference(row.original.open_block_time ?? 0)}
      </p>
    ),
  }),
  columnHelper.display({
    header: "Copied By",
    cell: () => <Identicon string="0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0" />,
  }),
]
