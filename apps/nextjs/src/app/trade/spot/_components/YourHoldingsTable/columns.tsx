import { createColumnHelper } from "@tanstack/react-table"

import BuyCell from "~/app/_trending/_components/TrendingTokensTable/BuyCell"
import SellActionsCell from "~/app/trade/spot/_components/YourHoldingsTable/SellActionsCell"
import SharePnLDialog from "~/app/traders/spot/_components/SharePnLDialog"
import { Cell } from "~/components/tableCells"
import TraderName from "~/components/TraderName"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import WalletCell from "~/components/WalletCell"

import { TraderType } from "@shotgun/types"
import { formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { PortfolioHoldings } from "."
import HoldingsCell from "./HoldingsCell"
import UnrealizedPnLCell from "./UnrealizedPnLCell"

const columnHelper = createColumnHelper<PortfolioHoldings>()

export const columns = [
  columnHelper.display({
    id: "id",
    enableSorting: false,
    cell: ({ row }) => <WalletCell walletAddress={row.original.wallet_address} simple />,
  }),
  columnHelper.display({
    id: "Asset",
    enableSorting: false,
    header: "Token",
    cell: ({ row }) => (
      <div className="flex shrink-0 items-center gap-2.5">
        <Image
          alt=""
          src={decodeURIComponent(row.original.token?.image || "") || undefined}
          className="size-10 rounded-full"
        />

        <div className="truncate">
          <p className="text-base font-medium group-hover:underline">
            {row.original.token?.symbol}
          </p>

          <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
            <TraderName address={row.original.token_address} type={TraderType.SPOT} />
            <CopyButton size={12} text={row.original.token_address} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unr. PnL",
    cell: ({ row }) => <UnrealizedPnLCell row={row.original} />,
  }),
  columnHelper.display({
    header: "R. PnL",
    cell: ({ row }) => {
      if (!("realized" in row.original)) return null

      if (row.original.realized === 0 && row.original.roi === 0) {
        return <Badge variant="secondary">HODL</Badge>
      }

      return (
        <div className="flex flex-col text-xs">
          <Cell value={row.original.realized} precision={2} />
          <Cell value={row.original.roi} precision={2} percentage />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => <HoldingsCell row={row.original} />,
  }),
  columnHelper.display({
    header: "Bought",
    cell: ({ row }) => {
      if (!("total_invested" in row.original)) return null

      return <Cell colorCoded={false} value={row.original.total_invested} />
    },
  }),
  columnHelper.display({
    header: "Sold",
    cell: ({ row }) => {
      if (!("sold_usd" in row.original)) return null

      return <Cell colorCoded={false} value={row.original.sold_usd} />
    },
  }),
  columnHelper.display({
    header: "TXs",
    id: "TXs",
    cell: ({ row }) => {
      if (!("buy_transactions" in row.original) || !("sell_transactions" in row.original))
        return null

      return (
        <div className="text-border-secondary text-xs">
          <span className="text-primary-green">{formatAmount(row.original.buy_transactions)}</span>
          {"/"}
          <span className="text-primary-red">{formatAmount(row.original.sell_transactions)}</span>
        </div>
      )
    },
  }),
  columnHelper.display({
    id: "buy-actions",
    cell: ({ row }) => {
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
                price: row.original.price ?? 0,
                image: row.original.token?.image ?? undefined,
              }}
            />
          )}
        </div>
      )
    },
  }),
  columnHelper.display({
    id: "sell-actions",
    cell: ({ row }) => <SellActionsCell row={row.original} />,
  }),
]
