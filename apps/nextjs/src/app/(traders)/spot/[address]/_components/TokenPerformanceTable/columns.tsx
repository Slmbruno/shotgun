import { createColumnHelper } from "@tanstack/react-table"
import { Filter } from "lucide-react"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Button, Image, Input, Separator } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { TokenAction } from "@shotgun/types/spot"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TokenAction>()

export const columns = [
  columnHelper.accessor("token.token_address", {
    id: "Token",
    enableSorting: false,
    header: () => (
      <div className="flex items-center gap-1">
        <p>Token</p>

        <FeatureEnabled featureFlag="QA_TESTING">
          <Popover>
            <PopoverTrigger>
              <Filter size={12} className="stroke-text-muted hover:stroke-white" />
            </PopoverTrigger>

            <PopoverContent className="p-3">
              <Input placeholder="Search for Token" value="" />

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
        </FeatureEnabled>
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <Image alt="" src={row.original.token.image ?? undefined} className="size-8 rounded-full" />

        <div className="text-muted-foreground">
          <p className="font-medium">
            {row.original.token.denom ?? formatAddress(row.original.token.token_address)}
          </p>

          <div className="flex items-center gap-1">
            <p>{formatAddress(row.original.token.token_address)}</p>
            <CopyButton size={12} text={row.original.token.token_address} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("unrealized_pnl", {
    id: "Unrealized PnL",
    enableSorting: false,
    header: () => <MinMaxPopver title="Unrealized PnL" />,
    cell: ({ row }) => {
      if (row.original.unrealized_pnl === 0 && row.original.unrealized_roi === 0) {
        return <Badge variant="destructive">SOLD ALL</Badge>
      }

      return (
        <div className="flex flex-col text-end">
          <Cell value={row.original.unrealized_pnl} decimals={2} />
          <Cell value={row.original.unrealized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.accessor("realized_pnl", {
    header: () => <MinMaxPopver title="Realized PnL" />,
    cell: ({ row }) => {
      if (row.original.realized_pnl === 0 && row.original.realized_roi === 0) {
        return <Badge variant="positive">HODL</Badge>
      }

      return (
        <div className="flex flex-col text-end">
          <Cell value={row.original.realized_pnl} decimals={2} />
          <Cell value={row.original.realized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.accessor("holdings_in_usd", {
    id: "Holdings",
    enableSorting: false,
    header: () => <MinMaxPopver title="Holdings" />,
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.holdings_in_usd} decimals={2} />
        <p>{formatAmount(row.original.holdings_amount, { abbreviate: true })}</p>
      </div>
    ),
  }),
  columnHelper.accessor("avg_buy_amount", {
    id: "Buy (Avg.)",
    enableSorting: false,
    header: () => <MinMaxPopver title="Buy (Avg.)" />,
    cell: ({ row }) => (
      <div>
        <p>
          Bought:{" "}
          <Cell
            colorCoded={false}
            value={row.original.buy_amount * row.original.avg_buy_price}
            decimals={2}
          />
        </p>
        <p>Amount: {formatAmount(row.original.buy_amount, { abbreviate: true })}</p>
        <p className="text-muted-foreground">
          Price:{" "}
          <Cell
            colorCoded={false}
            value={row.original.avg_buy_price}
            decimals={2}
            className="text-muted-foreground"
          />
        </p>
      </div>
    ),
  }),
  columnHelper.accessor("avg_sell_amount", {
    id: "Sell (Avg.)",
    enableSorting: false,
    header: () => <MinMaxPopver title="Sell (Avg.)" />,
    cell: ({ row }) => (
      <div>
        <p>
          Sold:{" "}
          <Cell
            colorCoded={false}
            value={row.original.sell_amount * row.original.avg_sell_price}
            decimals={2}
          />
        </p>
        <p>Amount: {formatAmount(row.original.sell_amount, { abbreviate: true })}</p>
        <p className="text-muted-foreground">
          Price:{" "}
          <Cell
            colorCoded={false}
            value={row.original.avg_sell_price}
            decimals={2}
            className="text-muted-foreground"
          />
        </p>
      </div>
    ),
  }),
  columnHelper.accessor("thirty_day_txs.buy", {
    id: "30d Txs",
    enableSorting: false,
    header: () => <MinMaxPopver title="30d Txs" />,
    cell: ({ row }) => (
      <div className="text-muted-foreground">
        <span className="text-positive-foreground">
          {formatAmount(row.original.thirty_day_txs.buy, { decimals: 0 })}
        </span>
        {" / "}
        <span className="text-destructive-foreground">
          {formatAmount(row.original.thirty_day_txs.buy, { decimals: 0 })}
        </span>
      </div>
    ),
  }),
  columnHelper.display({
    id: "Actions",
    cell: () => (
      <div
        className="text-muted-foreground flex items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <BuySellDialog />
      </div>
    ),
  }),
]
