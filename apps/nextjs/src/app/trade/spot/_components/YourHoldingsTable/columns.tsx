import { createColumnHelper } from "@tanstack/react-table"

import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import Identicon from "~/components/Identicon"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { PortfolioTokenConverted } from "~/app/portfolio/spot/page"

const columnHelper = createColumnHelper<PortfolioTokenConverted>()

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
      if (row.original.unrealized === 0 && row.original.unrealized_roi === 0) {
        return <Badge variant="destructive">SOLD ALL</Badge>
      }

      return (
        <div className="flex flex-col">
          <Cell value={row.original.unrealized} decimals={2} className="text-base font-medium" />
          <Cell value={row.original.unrealized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => {
      if (row.original.realized === 0 && row.original.roi === 0) {
        return <Badge variant="positive">HODL</Badge>
      }

      return (
        <div className="flex flex-col">
          <Cell value={row.original.realized} decimals={2} className="text-base font-medium" />
          <Cell value={row.original.roi} percentage className="text-xs" />
        </div>
      )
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
      const calculatedPrice = row.original.current_value / row.original.holding

      return (
        <div className="text-xs!">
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
            {formatAmount(row.original.average_buy_amount / calculatedPrice, {
              decimals: 4,
              abbreviate: true,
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
  columnHelper.display({
    header: "Sold Avg.",
    cell: ({ row }) => {
      const price = row.original.current_value / row.original.holding

      return (
        <div className="text-xs!">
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
  columnHelper.display({
    header: "TXs",
    cell: ({ row }) => (
      <div className="text-muted-foreground text-base">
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
