import { createColumnHelper } from "@tanstack/react-table"

import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import { DateHeader } from "~/components/DateHeader"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, DateCell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { TradeActivity } from "@shotgun/types/spot"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

const columnHelper = createColumnHelper<TradeActivity>()

export const columns = [
  columnHelper.accessor("block_time", {
    id: "Date",
    header: () => <DateHeader tableId="trader-activity-table" />,
    enableSorting: false,
    cell: ({ row }) => (
      <DateCell timestamp={row.original.block_time / 1000} tableId="trader-activity-table" />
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
        <Badge size="sm" variant={row.original.action_type === "BUY" ? "positive" : "destructive"}>
          {row.original.action_type === "BUY" ? "B" : "S"}
        </Badge>

        <Image
          alt=""
          src={
            row.original.token.image && row.original.token.image !== ""
              ? row.original.token.image
              : undefined
          }
          className="ml-2 size-5 shrink-0 rounded-full"
        />

        <p className="ml-1">{row.original.token.denom}</p>
      </div>
    ),
  }),
  columnHelper.accessor("amount", {
    id: "Total USD",
    enableSorting: false,
    header: () => <MinMaxPopver title="Total USD" />,
    cell: ({ row }) => <Cell value={row.original.amount * row.original.price} colorCoded={false} />,
  }),
  columnHelper.accessor("amount", {
    id: "Token Amount",
    enableSorting: false,
    header: () => <MinMaxPopver title="Token Amount" />,
    cell: ({ row }) => (
      <p>
        {formatAmount(row.original.amount, { abbreviate: true })} {row.original.token.denom}
      </p>
    ),
  }),
  columnHelper.accessor("price", {
    id: "Price",
    enableSorting: false,
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} precision={4} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Actions",
    cell: ({ row }) => (
      <BuyCell
        pageKey={TPageKey.SPOT_ADDRESS}
        token={{
          address: row.original.token.token_address,
          symbol: row.original.token.denom ?? "",
          decimals: row.original.token.decimals,
        }}
      />
    ),
  }),
  columnHelper.display({
    header: "Tx",
    cell: ({ row }) => (
      <a href={`https://solscan.io/tx/${row.original.transaction_id}`} target="_blank">
        <Image
          src="/Solscan-logo2.svg"
          alt="Solscan"
          width={16}
          height={16}
          className="fill-muted-foreground hover:fill-foreground"
        />
      </a>
    ),
  }),
]
