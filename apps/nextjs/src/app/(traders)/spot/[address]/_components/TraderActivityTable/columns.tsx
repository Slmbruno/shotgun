import { createColumnHelper } from "@tanstack/react-table"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import { DateHeader } from "~/components/DateHeader"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, DateCell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TradeActivity>()

export const columns = [
  columnHelper.accessor("block_time", {
    id: "Date",
    header: () => <DateHeader tableId="trader-activity-table" />,
    enableSorting: true,
    cell: ({ row }) => (
      <DateCell timestamp={row.original.block_time} tableId="trader-activity-table" />
    ),
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.wallet_address} size={32} />
        <div>
          <p>{formatAddress(row.original.wallet_address)}</p>
          <div className="flex items-center gap-1">
            <p className="text-muted-foreground">{formatAddress(row.original.wallet_address)}</p>
            <CopyButton text={row.original.wallet_address} size={12} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex shrink-0 items-center">
        <Badge
          className={cn(
            "mr-2 size-5",
            row.original.action_type === "BUY"
              ? "bg-positive/10 text-positive"
              : "bg-destructive/10 text-destructive"
          )}
        >
          {row.original.action_type === "BUY" ? "B" : "S"}
        </Badge>

        <Image
          alt=""
          src={row.original.token.image ?? undefined}
          className="size-5 shrink-0 rounded-full"
        />

        <p className="ml-1">{row.original.token.denom}</p>
      </div>
    ),
  }),
  columnHelper.accessor("amount", {
    id: "Total USD",
    header: () => <MinMaxPopver title="Total USD" />,
    cell: ({ row }) => (
      <Cell
        value={row.original.amount * row.original.price}
        className="text-muted-foreground"
        colorCoded={false}
      />
    ),
  }),
  columnHelper.accessor("amount", {
    id: "Token Amount",
    header: () => <MinMaxPopver title="Token Amount" />,
    cell: ({ row }) => (
      <p className="text-muted-foreground">
        {formatAmount(row.original.amount, { abbreviate: true })} {row.original.token.denom}
      </p>
    ),
  }),
  columnHelper.accessor("price", {
    id: "Price",
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => (
      <Cell
        value={row.original.price}
        precision={5}
        className="text-muted-foreground"
        colorCoded={false}
      />
    ),
  }),
  columnHelper.display({
    header: "Actions",
    cell: () => (
      <div
        className="text-muted-foreground flex items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <BuySellDialog />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Tx",
    cell: ({ row }) => (
      <a href={`https://solscan.io/tx/${row.original.transaction_id}`} target="_blank">
        <Image src="/Solscan-logo.svg" alt="Solscan" width={16} height={16} />
      </a>
    ),
  }),
]
