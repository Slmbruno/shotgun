import { createColumnHelper } from "@tanstack/react-table"

import { TimeAgo } from "~/app/trade/spot/_components/AllTradesTable/columns"
import AmountCell from "~/app/trade/spot/_components/TradesPanel/AmountCell"
import AmountHeader from "~/app/trade/spot/_components/TradesPanel/AmountHeader"
import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

const columnHelper = createColumnHelper<TradeActivity & { maxValue: number }>()

export const columns = [
  // columnHelper.accessor("block_time", {
  //   id: "Date",
  //   enableSorting: false,
  //   cell: ({ row }) => (
  //     <DateCell timestamp={row.original.block_time} tableId="trader-activity-table" />
  //   ),
  // }),
  columnHelper.accessor("transaction_id", {
    enableSorting: false,
    header: "Age",
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger
          className="hover:underline"
          onClick={(e) => {
            e.stopPropagation()
            window.open(`https://solscan.io/tx/${row.original.transaction_id}`, "_blank")
          }}
        >
          <TimeAgo timestamp={row.original.block_time} hash={row.original.transaction_id} />
        </TooltipTrigger>
        <TooltipContent>Open in Solscan</TooltipContent>
      </Tooltip>
    ),
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge
        className="font-bold"
        variant={row.original.action_type === "BUY" ? "positive" : "destructive"}
      >
        {row.original.action_type === "BUY" ? "Buy" : "Sell"}
      </Badge>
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
            <p className="text-foreground-tertiary">{formatAddress(row.original.wallet_address)}</p>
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
        <Image
          alt=""
          src={
            row.original.token.image && row.original.token.image !== ""
              ? row.original.token.image
              : undefined
          }
          className="ml-2 size-5 shrink-0 rounded-full"
        />

        <p className="ml-1 group-hover:underline">{row.original.token.denom}</p>
      </div>
    ),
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
  // columnHelper.accessor("amount", {
  //   id: "Total USD",
  //   enableSorting: false,
  //   header: () => <MinMaxPopver title="Total USD" />,
  //   cell: ({ row }) => <Cell value={row.original.amount * row.original.price} colorCoded={false} />,
  // }),
  columnHelper.display({
    id: "Total USD",
    header: () => <AmountHeader tableId="trader-activity-table-amount" />,
    cell: ({ row }) => {
      const usdValue = row.original.amount * row.original.price

      return (
        <div className={cn("flex size-full items-center bg-gradient-to-r")}>
          <span
            style={{
              width: `${(usdValue / row.original.maxValue) * 100}%`,
            }}
            className={cn(
              "absolute top-0 left-0 h-full bg-gradient-to-r",
              row.original.action_type === "BUY"
                ? "from-positive/[0.01] to-positive/10"
                : "from-destructive/[0.01] to-destructive/10"
            )}
          />
          <AmountCell
            tableId="trader-activity-table-amount"
            type={row.original.action_type === "BUY" ? "buy" : "sell"}
            amount={row.original.amount}
            value={usdValue}
            isSol={false}
          />
        </div>
      )
    },
  }),
  columnHelper.accessor("price", {
    id: "Price",
    enableSorting: false,
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} precision={4} colorCoded={false} />,
  }),
  columnHelper.display({
    id: "Actions",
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
]
