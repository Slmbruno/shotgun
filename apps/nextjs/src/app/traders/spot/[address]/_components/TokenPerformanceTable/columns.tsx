import { createColumnHelper } from "@tanstack/react-table"

import SharePnLDialog from "../../../_components/SharePnLDialog"
import { PortfolioTokenConverted } from "~/app/portfolio/_components/SpotPortfolio"
import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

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
            <p>{formatAddress(row.original.token_address, 3)}</p>
            <CopyButton size={12} text={row.original.token_address} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("unrealized", {
    enableSorting: true,
    header: () => <MinMaxPopver title="Unr. PnL" />,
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
  columnHelper.accessor("balanceValue", {
    header: () => <MinMaxPopver title="Holdings" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <Cell
          colorCoded={false}
          value={row.original.balanceValue}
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
  columnHelper.accessor("avgBuy", {
    header: () => <MinMaxPopver title="Bought Avg" />,
    cell: ({ row }) => {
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
            className="text-muted-foreground"
            precision={4}
            decimals={2}
          />
        </div>
      )
    },
  }),
  columnHelper.accessor("avgSell", {
    header: () => <MinMaxPopver title="Sold Avg" />,
    cell: ({ row }) => {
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
    },
  }),
  columnHelper.accessor("total_transactions", {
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
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
        <BuyCell
          pageKey={TPageKey.SPOT_ADDRESS}
          token={{
            address: row.original.token_address,
            symbol: row.original.token?.symbol ?? "",
            decimals: row.original.decimals,
          }}
        />
        <SharePnLDialog
          data={{
            pnl: row.original.realized,
            roi: row.original.roi,
            bought: row.original.avgBuy,
            sold: row.original.avgSell,
            leverage: null,
          }}
        />
      </div>
    ),
  }),
]
