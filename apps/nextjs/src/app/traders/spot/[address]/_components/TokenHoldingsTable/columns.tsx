import { createColumnHelper } from "@tanstack/react-table"

import SharePnLDialog from "../../../_components/SharePnLDialog"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import SellActionsCell from "../TokenPerformanceTable/SellActionsCell"

const columnHelper = createColumnHelper<PortfolioHoldings>()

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
          <p className="text-base font-medium group-hover:underline">
            {row.original.token?.symbol}
          </p>

          <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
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
      if ("unrealized" in row.original) {
        if (row.original.unrealized === 0 && row.original.unrealized_roi === 0) {
          return <Badge variant="secondary">SOLD ALL</Badge>
        }

        return (
          <div className="flex flex-col gap-0.5">
            <Cell value={row.original.unrealized} precision={2} signed />
            <Cell
              value={row.original.unrealized_roi}
              precision={2}
              percentage
              signed
              className="text-xs"
            />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.accessor("realized", {
    header: () => <MinMaxPopver title="PnL" />,
    cell: ({ row }) => {
      if ("realized" in row.original && row.original.realized === 0 && row.original.roi === 0) {
        return <Badge variant="secondary">HODL</Badge>
      }

      if ("realized" in row.original) {
        return (
          <div className="flex flex-col gap-0.5">
            <Cell value={row.original.realized} precision={2} signed />
            <Cell value={row.original.roi} precision={2} signed percentage className="text-xs" />
          </div>
        )
      }

      return null
    },
  }),
  columnHelper.accessor("balanceValue", {
    header: () => <MinMaxPopver title="Holdings" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <Cell colorCoded={false} value={row.original.balanceValue} decimals={2} />
        <p className="text-foreground-tertiary text-xs">
          {formatAmount(row.original.balance, { abbreviate: true, decimals: 2 })}{" "}
          {row.original.token?.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.accessor("avgBuy", {
    header: () => <MinMaxPopver title="Bought" />,
    cell: ({ row }) => {
      if ("total_invested" in row.original && row.original.total_invested) {
        return (
          <Cell colorCoded={false} value={row.original.total_invested} precision={4} decimals={2} />
        )
      }

      return null
    },
  }),
  columnHelper.accessor("avgSell", {
    header: () => <MinMaxPopver title="Sold" />,
    cell: ({ row }) => {
      if ("sold_usd" in row.original && row.original.sold_usd) {
        return <Cell colorCoded={false} value={row.original.sold_usd} precision={4} decimals={2} />
      }

      return null
    },
  }),
  columnHelper.accessor("total_transactions", {
    header: () => <MinMaxPopver title="Trades" />,
    cell: ({ row }) => {
      if ("buy_transactions" in row.original && "sell_transactions" in row.original) {
        return (
          <div className="text-border-secondary">
            <span className="text-primary-green">
              {formatAmount(row.original.buy_transactions, { abbreviate: true, decimals: 0 })}
            </span>
            /
            <span className="text-primary-red">
              {formatAmount(row.original.sell_transactions, { abbreviate: true, decimals: 0 })}
            </span>
          </div>
        )
      }

      return null
    },
  }),

  columnHelper.display({
    id: "buy-actions",
    cell: ({ row }) => {
      console.log(row.original.token)
      return (
        <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
          {"realized" in row.original &&
            "roi" in row.original &&
            "avgBuy" in row.original &&
            "avgSell" in row.original && (
              <SharePnLDialog
                data={{
                  pnl: row.original.realized,
                  roi: row.original.roi,
                  bought: row.original.avgBuy,
                  sold: row.original.avgSell,
                  leverage: null,
                  token: {
                    image: row.original.token?.image ?? "",
                    symbol: row.original.token?.symbol ?? "",
                  },
                }}
              />
            )}
          {row.original.balanceValue > 0 && (
            <BuyCell
              pageKey={TPageKey.SPOT_ADDRESS}
              token={{
                address: row.original.token_address,
                symbol: row.original.token?.symbol ?? "",
                decimals: row.original.decimals,
              }}
            />
          )}
        </div>
      )
    },
  }),
  columnHelper.display({
    id: "sell-actions",
    cell: ({ row }) => {
      return <SellActionsCell row={row.original} />
    },
  }),
]
