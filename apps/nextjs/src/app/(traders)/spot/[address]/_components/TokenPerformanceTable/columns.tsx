import { createColumnHelper } from "@tanstack/react-table"
import { Filter } from "lucide-react"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Button, Image, Input, Separator } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { TokenAction } from "@shotgun/types/spot"
import { formatAmount } from "@shotgun/utils/format"

import { env } from "~/env"

const columnHelper = createColumnHelper<TokenAction>()

export const columns = [
  columnHelper.accessor("token.token_address", {
    id: "Token",
    header: () => (
      <div className="flex items-center gap-1">
        <p>Token</p>

        <Popover>
          <PopoverTrigger>
            <Filter size={12} className="stroke-text-muted hover:stroke-white" />
          </PopoverTrigger>

          <PopoverContent className="p-3">
            <Input placeholder="Search for Token or Token Address" value="" />

            <Separator className="my-2" />

            <div className="flex gap-4">
              <Button size="sm" className="w-full" variant="outline">
                Reset
              </Button>
              <Button size="sm" className="w-full">
                Search
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Image
          alt=""
          src={row.original.token.image}
          className="size-8 rounded-full border border-border"
        />
        <div>
          <div className="flex items-center gap-1">
            <p className="font-bold">{row.original.token.denom}</p>
            <CopyButton size={12} text={row.original.token.token_address} />
          </div>

          <p className="text-[#C7CDDA]">{row.original.token.chain}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("unrealized_pnl", {
    id: "Unrealized PnL",
    header: () => (
      <div className="flex items-center gap-1">
        <p>Unrealized PnL</p>

        <MinMaxPopver />
      </div>
    ),
    cell: ({ row }) => {
      if (row.original.unrealized_pnl === 0 && row.original.unrealized_roi === 0) {
        return <p className="text-[#777E8C]">SELL ALL</p>
      }

      return (
        <div className="text-end">
          <Cell value={row.original.unrealized_pnl} decimals={2} />
          <Cell value={row.original.unrealized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.accessor("realized_pnl", {
    id: "Realized PnL",
    header: () => (
      <div className="flex items-center gap-1">
        <p>Realized PnL</p>
        <MinMaxPopver />
      </div>
    ),
    cell: ({ row }) => {
      if (row.original.realized_pnl === 0 && row.original.realized_roi === 0) {
        return <p className="text-[#777E8C]">HODL</p>
      }

      return (
        <div className="text-end">
          <Cell value={row.original.realized_pnl} decimals={2} />
          <Cell value={row.original.realized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.accessor("holdings_in_usd", {
    id: "Holdings",
    header: () => (
      <div className="flex items-center gap-1">
        <p>Holdings</p>
        <MinMaxPopver />
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.holdings_in_usd} decimals={2} />
        <p className="text-text-muted">
          {formatAmount(row.original.holdings_amount, { abbreviate: true })}
        </p>
      </div>
    ),
  }),
  columnHelper.accessor("avg_buy_amount", {
    id: "Buy (Avg.)",
    header: () => (
      <div className="flex items-center gap-1">
        <p>Buy (Avg.)</p>
        <MinMaxPopver />
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.avg_buy_amount} decimals={2} />
        <Cell
          colorCoded={false}
          value={row.original.avg_buy_price}
          decimals={2}
          className="text-text-muted"
        />
      </div>
    ),
  }),
  columnHelper.accessor("avg_sell_amount", {
    id: "Sell (Avg.)",
    header: () => (
      <div className="flex items-center gap-1">
        <p>Sell (Avg.)</p>
        <MinMaxPopver />
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.avg_sell_amount} decimals={2} />
        <Cell
          colorCoded={false}
          value={row.original.avg_sell_price}
          decimals={2}
          className="text-text-muted"
        />
      </div>
    ),
  }),
  columnHelper.accessor("thirty_day_txs.buy", {
    id: "30d Txs",
    header: () => (
      <div className="flex items-center gap-1">
        <p>30d Txs</p>
        <MinMaxPopver />
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-text-muted">
        <span className="text-[#80C69A]">
          {formatAmount(
            env.NEXT_PUBLIC_DEV_ENV === "true"
              ? row.original.thirty_day_txs.buy
              : row.original.number_buys,
            { decimals: 0 }
          )}
        </span>
        /
        <span className="text-[#E57070]">
          {formatAmount(
            env.NEXT_PUBLIC_DEV_ENV === "true"
              ? row.original.thirty_day_txs.buy
              : row.original.number_sells,
            { decimals: 0 }
          )}
        </span>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Actions",
    cell: () => (
      <div className="flex items-center gap-3 text-text-muted" onClick={(e) => e.stopPropagation()}>
        <BuySellDialog />
      </div>
    ),
  }),
]
