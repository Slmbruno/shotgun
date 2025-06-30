import { createColumnHelper } from "@tanstack/react-table"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { PortfolioTokenConverted } from "~/app/portfolio/spot/page"

const columnHelper = createColumnHelper<PortfolioTokenConverted>()

export const columns = [
  columnHelper.accessor("token", {
    id: "Token",
    enableSorting: false,
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <Image
          alt=""
          src={decodeURIComponent(row.original.token?.image || "") || undefined}
          className="size-10 rounded-full"
        />

        <div>
          <p className="text-base font-medium">{row.original.token?.symbol}</p>

          <div className="text-muted-foreground flex items-center gap-1 text-xs">
            <p>{formatAddress(row.original.address, 3)}</p>
            <CopyButton size={12} text={row.original.address} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("unrealized", {
    id: "uPnl",
    enableSorting: false,
    header: () => <MinMaxPopver title="uPnL" />,
    cell: ({ row }) => {
      if (row.original.unrealized === 0 && row.original.unrealized_roi === 0) {
        return <Badge variant="secondary">SOLD ALL</Badge>
      }

      return (
        <div className="flex flex-col gap-0.5">
          <Cell value={row.original.unrealized} decimals={2} className="text-base" />
          <Cell value={row.original.unrealized_roi} percentage className="text-xs opacity-60" />
        </div>
      )
    },
  }),
  columnHelper.accessor("realized", {
    id: "PnL",
    header: () => <MinMaxPopver title="PnL" />,
    cell: ({ row }) => {
      if (row.original.realized === 0 && row.original.roi === 0) {
        return <Badge variant="secondary">HODL</Badge>
      }

      return (
        <div className="flex flex-col gap-0.5">
          <Cell value={row.original.realized} decimals={2} className="text-base" />
          <Cell value={row.original.roi} percentage className="text-xs opacity-60" />
        </div>
      )
    },
  }),
  columnHelper.accessor("holding", {
    id: "Holdings",
    header: () => <MinMaxPopver title="Holdings Pulsar??Soltracker" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <Cell
          colorCoded={false}
          value={row.original.balanceValue ?? row.original.holding} //TODO
          decimals={2}
          className="text-base"
        />
        <p className="text-muted-foreground text-xs opacity-60">
          {formatAmount(row.original.balance, { abbreviate: true, decimals: 2 })}{" "}
          {row.original.token?.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.accessor("total_invested", {
    id: "Avg Buy",
    enableSorting: false,
    header: () => <MinMaxPopver title="Avg Buy" />,
    cell: ({ row }) => {
      const calculatedPrice = row.original.current_value / row.original.holding

      return (
        <div className="text-xs">
          <p className="font-medium">
            Bought:{" "}
            <Cell
              colorCoded={false}
              value={row.original.total_invested / row.original.buy_transactions}
              decimals={4}
            />
          </p>
          <p className="font-medium">
            Amount:{" "}
            {formatAmount(row.original.average_buy_amount / calculatedPrice, {
              abbreviate: true,
              decimals: 2,
            })}{" "}
            {row.original.token?.symbol}
          </p>
          <p className="text-muted-foreground">
            Price:{" "}
            <Cell
              colorCoded={false}
              value={calculatedPrice}
              decimals={4}
              className="text-muted-foreground"
            />
          </p>
        </div>
      )
    },
  }),
  columnHelper.accessor("total_sold", {
    id: "Avg Sell",
    enableSorting: false,
    header: () => <MinMaxPopver title="Avg Sell" />,
    cell: ({ row }) => {
      const price = row.original.current_value / row.original.holding

      return (
        <div className="text-xs">
          <p>
            Sold:{" "}
            <Cell
              colorCoded={false}
              value={row.original.total_sold / row.original.sell_transactions}
              decimals={4}
            />
          </p>
          <p className="text-red-500">Amount: {}</p>
          <p className="text-muted-foreground">
            Price:{" "}
            <Cell colorCoded={false} value={price} decimals={4} className="text-muted-foreground" />
          </p>
        </div>
      )
    },
  }),
  columnHelper.accessor("total_transactions", {
    id: "Trades",
    enableSorting: false,
    header: () => <MinMaxPopver title="Trades" />,
    cell: ({ row }) => (
      <div className="text-muted-foreground">
        <span className="text-positive">
          {formatAmount(row.original.buy_transactions, { decimals: 0 })}
        </span>
        /
        <span className="text-destructive">
          {formatAmount(row.original.sell_transactions, { decimals: 0 })}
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
