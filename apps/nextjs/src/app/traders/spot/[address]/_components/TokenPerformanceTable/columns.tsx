import { createColumnHelper } from "@tanstack/react-table"
import { Wallet } from "lucide-react"

import SharePnLDialog from "../../../_components/SharePnLDialog"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import Identicon, { generateColorFromText } from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import SellActionsCell from "./SellActionsCell"

const columnHelper = createColumnHelper<PortfolioHoldings>()

const TokenCell = ({ row }: { row: PortfolioHoldings }) => {
  const walletAddresses = Array.isArray(row.wallet_address)
    ? row.wallet_address
    : [row.wallet_address]
  const firstWalletAddress = walletAddresses[0] ?? ""

  const { spotWallets } = useWalletDataClient()

  return (
    <div className="flex shrink-0 items-center gap-2.5" onClick={(e) => e.stopPropagation()}>
      {walletAddresses.length === 1 ? (
        <Identicon string={firstWalletAddress} size={16} simple />
      ) : (
        <Tooltip>
          <TooltipTrigger>
            <div className="flex shrink-0 items-center gap-1">
              <Wallet size={16} className="stroke-foreground-tertiary" />
              <p className="text-foreground-tertiary">{walletAddresses.length}</p>
            </div>
          </TooltipTrigger>
          <TooltipContent className="px-3! py-1.5!">
            <div className="flex flex-col gap-2">
              {walletAddresses.map((address) => (
                <div key={address} className="flex items-center gap-2">
                  <Wallet size={12} style={{ stroke: generateColorFromText(address) }} />
                  <p className="text-xs">
                    {spotWallets.find((wallet) => wallet.address === address)?.wallet_name ??
                      formatAddress(address, 3)}
                  </p>
                </div>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      )}

      <Image
        alt=""
        src={decodeURIComponent(row.token?.image || "") || undefined}
        className="size-10 rounded-full"
      />

      <div className="truncate">
        <p className="text-base font-medium group-hover:underline">{row.token?.symbol}</p>

        <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
          <p>{formatAddress(row.token_address, 3)}</p>
          <CopyButton size={12} text={row.token_address} />
        </div>
      </div>
    </div>
  )
}
export const columns = [
  columnHelper.accessor("token", {
    id: "Token",
    enableSorting: false,
    header: "Token",
    cell: ({ row }) => <TokenCell row={row.original} />,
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
  columnHelper.accessor("total_invested", {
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
  columnHelper.accessor("sold_usd", {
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
