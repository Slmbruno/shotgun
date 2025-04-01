import { createColumnHelper } from "@tanstack/react-table"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, DateCell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TradeActivity>()

export const columns = [
  columnHelper.display({
    header: "Date",
    enableSorting: true,
    cell: ({ row }) => <DateCell timestamp={row.original.block_time} />,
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
    header: "Type",
    cell: ({ row }) => (
      <div
        className={cn(
          "w-full rounded-full px-1.5 py-0.5 text-center font-bold",
          row.original.action_type === "BUY"
            ? "bg-[#60CA8B]/10 text-[#60CA8B]"
            : "bg-[#E9595C]/10 text-[#E9595C]"
        )}
      >
        {row.original.action_type}
      </div>
    ),
  }),
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Image
          alt=""
          src={row.original.token.image ?? undefined}
          className="size-8 rounded-full border border-border"
        />
        <p className="font-bold">{row.original.token.denom}</p>
        <CopyButton text={row.original.token.token_address} />
      </div>
    ),
  }),
  columnHelper.accessor("amount", {
    id: "Total USD",
    header: () => <MinMaxPopver title="Total USD" />,
    cell: ({ row }) => <Cell value={row.original.amount * row.original.price} colorCoded={false} />,
  }),
  columnHelper.accessor("amount", {
    id: "Token Amount",
    header: () => <MinMaxPopver title="Token Amount" />,
    cell: ({ row }) => <p>{formatAmount(row.original.amount, { abbreviate: true })}</p>,
  }),
  columnHelper.accessor("price", {
    id: "Price",
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} precision={5} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Actions",
    cell: () => (
      <div
        className="flex items-center gap-3 text-muted-foreground"
        onClick={(e) => e.stopPropagation()}
      >
        <BuySellDialog />
      </div>
    ),
  }),
  columnHelper.display({
    id: "hash",
    cell: ({ row }) => (
      <a href={`https://solscan.io/token/${row.original.token.token_address}`} target="_blank">
        <Image src="/solscan.svg" alt="Solscan" width={16} height={16} />
      </a>
    ),
  }),
]
