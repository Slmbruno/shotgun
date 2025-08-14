import { createColumnHelper } from "@tanstack/react-table"

import Identicon from "~/components/Identicon"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { PortfolioHoldings } from "."
import SellCell from "./SellCell"

const columnHelper = createColumnHelper<PortfolioHoldings>()

export const columns = [
  columnHelper.display({
    id: "id",
    enableSorting: false,
    cell: ({ row }) => <Identicon string={row.original.wallet_address} size={12} simple />,
  }),
  columnHelper.display({
    id: "Asset",
    enableSorting: false,
    header: () => (
      <div className="flex items-center gap-1">
        <p>Token</p>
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

          <div className="text-foreground-tertiary flex items-center gap-1">
            <p>{formatAddress(row.original.token_address, 3)}</p>
            <CopyButton size={12} text={row.original.token_address} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unr. PnL",
    cell: ({ row }) => {
      if ("unrealized" in row.original) {
        if (row.original.unrealized === 0 && row.original.unrealized_roi === 0) {
          return <Badge variant="secondary">SOLD ALL</Badge>
        }

        return (
          <div className="flex flex-col text-xs">
            <Cell value={row.original.unrealized} precision={2} signed />
            <Cell value={row.original.unrealized_roi} precision={2} percentage signed />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => {
      if ("realized" in row.original) {
        if (row.original.realized === 0 && row.original.roi === 0) {
          return <Badge variant="secondary">HODL</Badge>
        }

        return (
          <div className="flex flex-col text-xs">
            <Cell value={row.original.realized} precision={2} />
            <Cell value={row.original.roi} precision={2} percentage />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => (
      <div className="text-xs">
        <Cell colorCoded={false} value={row.original.balanceValue} decimals={2} />
        <p className="text-foreground-tertiary text-xs">
          {formatAmount(row.original.balance, { abbreviate: true, decimals: 2 })}{" "}
          {row.original.token?.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Bought Avg.",
    cell: ({ row }) => {
      if ("current_value" in row.original) {
        const calculatedPrice = row.original.current_value / row.original.holding

        return (
          <div className="flex flex-col gap-0.5 text-xs">
            <Cell colorCoded={false} value={row.original.avgBuy} precision={4} decimals={2} />

            <Cell
              colorCoded={false}
              value={calculatedPrice}
              precision={4}
              decimals={2}
              className="text-foreground-tertiary"
            />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.display({
    header: "Sold Avg.",
    cell: ({ row }) => {
      if ("current_value" in row.original) {
        const price = row.original.current_value / row.original.holding

        return (
          <div className="flex flex-col gap-0.5 text-xs">
            <Cell colorCoded={false} value={row.original.avgSell} precision={4} decimals={2} />
            <Cell
              colorCoded={false}
              value={price}
              precision={4}
              decimals={2}
              className="text-foreground-tertiary"
            />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.display({
    header: "TXs",
    id: "TXs",
    cell: ({ row }) => {
      if ("buy_transactions" in row.original && "sell_transactions" in row.original) {
        return (
          <div className="text-border-secondary text-xs">
            <span className="text-primary-green">
              {formatAmount(row.original.buy_transactions, { decimals: 0 })}
            </span>
            {"/"}
            <span className="text-primary-red">
              {formatAmount(row.original.sell_transactions, { decimals: 0 })}
            </span>
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.display({
    id: "Actions",
    cell: ({ row }) => (
      <SellCell
        token={{
          address: row.original.token_address,
          symbol: row.original.token?.symbol ?? "",
          decimals: row.original.decimals,
          image: row.original.token?.image ?? "",
        }}
        walletAddress={row.original.wallet_address}
      />
    ),
  }),
]
