import { createColumnHelper } from "@tanstack/react-table"

import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import Identicon from "~/components/Identicon"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { PortfolioHoldings } from "."

const columnHelper = createColumnHelper<PortfolioHoldings>()

export const columns = [
  columnHelper.display({
    id: "Asset",
    enableSorting: false,
    header: () => (
      <div className="flex items-center gap-1">
        <p>Asset</p>
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <Identicon string={row.original.wallet_address} size={12} simple />

        <Image
          alt=""
          src={decodeURIComponent(row.original.token?.image || "") || undefined}
          className="size-8 rounded-full"
        />

        <div>
          <p className="font-medium">{row.original.token?.symbol}</p>

          <div className="text-muted-foreground flex items-center gap-1">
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
          return <Badge variant="destructive">SOLD ALL</Badge>
        }

        return (
          <div className="flex flex-col">
            <Cell value={row.original.unrealized} precision={2} className="text-base font-medium" />
            <Cell
              value={row.original.unrealized_roi}
              precision={2}
              percentage
              className="text-xs"
            />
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
          return <Badge variant="positive">HODL</Badge>
        }

        return (
          <div className="flex flex-col">
            <Cell value={row.original.realized} precision={2} className="text-base font-medium" />
            <Cell value={row.original.roi} precision={2} percentage className="text-xs" />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => (
      <div>
        <Cell
          colorCoded={false}
          value={row.original.balanceValue}
          decimals={2}
          className="text-base font-medium"
        />
        <p className="text-muted-foreground text-xs">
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
            <Cell
              colorCoded={false}
              value={row.original.avgBuy}
              precision={4}
              decimals={2}
              className="font-medium"
            />

            <Cell
              colorCoded={false}
              value={calculatedPrice}
              precision={4}
              decimals={2}
              className="text-muted-foreground"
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
              className="text-muted-foreground"
            />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.display({
    header: "TXs",
    cell: ({ row }) => {
      if ("buy_transactions" in row.original && "sell_transactions" in row.original) {
        return (
          <div className="text-muted-foreground text-base">
            <span className="text-positive-foreground">
              {formatAmount(row.original.buy_transactions, { decimals: 0 })}
            </span>
            {" / "}
            <span className="text-destructive-foreground">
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
      <BuyCell
        pageKey={TPageKey.SPOT_ADDRESS}
        token={{
          address: row.original.token_address,
          symbol: row.original.token?.symbol ?? "",
          decimals: row.original.decimals,
        }}
      />
    ),
  }),
]
