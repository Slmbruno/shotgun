import { createColumnHelper } from "@tanstack/react-table"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { PortfolioTokenConverted } from "../../page"

const columnHelper = createColumnHelper<PortfolioTokenConverted>()

export const columns = [
  columnHelper.accessor("token", {
    id: "Asset",
    enableSorting: false,
    header: () => (
      <div className="flex items-center gap-1">
        <p>Asset</p>
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <Image
          alt=""
          src={decodeURIComponent(row.original.token?.image || "") || undefined}
          className="size-8 rounded-full"
        />

        <div>
          <p className="font-medium">{row.original.token?.symbol}</p>

          <div className="text-muted-foreground flex items-center gap-1">
            <p>{formatAddress(row.original.address, 3)}</p>
            <CopyButton size={12} text={row.original.address} />
          </div>
        </div>
      </div>
    ),
  }),
  // columnHelper.accessor("holding", {
  //   id: "Holdings",
  //   enableSorting: false,
  //   header: () => <MinMaxPopver title="Holdings" />,
  //   cell: ({ row }) => {
  //     const calculatedPrice = row.original.current_value / row.original.holding

  //     return (
  //       <div>
  //         <Cell colorCoded={false} value={row.original.holding * calculatedPrice} decimals={2} />
  //         <p>
  //           {row.original.holding} {row.original.token?.symbol}
  //         </p>
  //         <p>{calculatedPrice}</p>
  //       </div>
  //     )
  //   },
  // }),
  columnHelper.accessor("holding", {
    id: "Holdings",
    enableSorting: false,
    header: () => <MinMaxPopver title="Holdings" />,
    cell: ({ row }) => (
      <div>
        <Cell colorCoded={false} value={row.original.balanceValue} decimals={2} />
        <p>
          {formatAmount(row.original.balance, { abbreviate: true, decimals: 2 })}{" "}
          {row.original.token?.symbol}
        </p>
        <p>
          <Cell colorCoded={false} value={row.original.price} decimals={2} />
        </p>
      </div>
    ),
  }),
  columnHelper.accessor("unrealized", {
    id: "Unrealized PnL",
    enableSorting: false,
    header: () => <MinMaxPopver title="Unrealized PnL" />,
    cell: ({ row }) => {
      if (row.original.unrealized === 0 && row.original.unrealized_roi === 0) {
        return <Badge variant="destructive">SOLD ALL</Badge>
      }

      return (
        <div className="flex flex-col">
          <Cell value={row.original.unrealized} decimals={2} />
          <Cell value={row.original.unrealized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.accessor("realized", {
    header: () => <MinMaxPopver title="Realized PnL" />,
    cell: ({ row }) => {
      if (row.original.realized === 0 && row.original.roi === 0) {
        return <Badge variant="positive">HODL</Badge>
      }

      return (
        <div className="flex flex-col">
          <Cell value={row.original.realized} decimals={2} />
          <Cell value={row.original.roi} percentage className="text-xs" />
        </div>
      )
    },
  }),

  columnHelper.accessor("total_invested", {
    id: "Buy (Avg.)",
    enableSorting: false,
    header: () => <MinMaxPopver title="Buy (Avg.)" />,
    cell: ({ row }) => {
      const calculatedPrice = row.original.current_value / row.original.holding

      return (
        <div>
          <p>
            Bought:{" "}
            <Cell
              colorCoded={false}
              value={row.original.total_invested / row.original.buy_transactions}
              decimals={4}
            />
          </p>
          <p>
            Amount:{" "}
            <Cell
              colorCoded={false}
              value={row.original.average_buy_amount / calculatedPrice}
              decimals={4}
            />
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
    id: "Sell (Avg.)",
    enableSorting: false,
    header: () => <MinMaxPopver title="Sell (Avg.)" />,
    cell: ({ row }) => {
      const price = row.original.current_value / row.original.holding

      return (
        <div>
          <p>
            Sold:{" "}
            <Cell
              colorCoded={false}
              value={row.original.total_sold / row.original.sell_transactions}
              decimals={4}
            />
          </p>
          <p>Amount: {}</p>
          <p className="text-muted-foreground">
            Price:{" "}
            <Cell colorCoded={false} value={price} decimals={4} className="text-muted-foreground" />
          </p>
        </div>
      )
    },
  }),
  columnHelper.accessor("total_transactions", {
    id: "30d Txs",
    enableSorting: false,
    header: () => <MinMaxPopver title="30d Txs" />,
    cell: ({ row }) => (
      <div className="text-muted-foreground">
        <span className="text-positive-foreground">
          {formatAmount(row.original.buy_transactions, { decimals: 0 })}
        </span>
        {" / "}
        <span className="text-destructive-foreground">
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
