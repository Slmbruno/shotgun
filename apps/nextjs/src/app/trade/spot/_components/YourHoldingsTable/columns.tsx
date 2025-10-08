import { createColumnHelper } from "@tanstack/react-table"
import { Wallet } from "lucide-react"

import Identicon, { generateColorFromText } from "~/components/Identicon"
import { Cell } from "~/components/tableCells"
import TraderName from "~/components/TraderName"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { PortfolioHoldings } from "."
import useSpotTradingStore from "../../useSpotTradingStore"
import SellCell from "./SellCell"

const columnHelper = createColumnHelper<PortfolioHoldings>()

const Holdings = ({ row }: { row: PortfolioHoldings }) => {
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)

  const balanceValue =
    currentTokenAddress === row.token_address
      ? row.balance * (realtimeTokenInfo?.pool.price ?? 0)
      : row.balanceValue

  return (
    <div className="text-xs">
      <Cell colorCoded={false} value={balanceValue} precision={3} />
      <p className="text-foreground-tertiary text-xs">
        {formatAmount(row.balance, { abbreviate: true, decimals: 2 })} {row.token?.symbol}
      </p>
    </div>
  )
}

const PnL = ({ row }: { row: PortfolioHoldings }) => {
  if ("realized" in row) {
    if (row.realized === 0 && row.roi === 0) {
      return <Badge variant="secondary">HODL</Badge>
    }

    return (
      <div className="flex flex-col text-xs">
        <Cell value={row.realized} precision={2} />
        <Cell value={row.roi} precision={2} percentage />
      </div>
    )
  }

  return null
}

const UnrealizedPnL = ({ row }: { row: PortfolioHoldings }) => {
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)

  if ("unrealized" in row) {
    let currentBalanceValue = row.balanceValue
    let currentUnrealized = row.unrealized
    let currentUnrealizedRoi = row.unrealized_roi

    if (currentTokenAddress === row.token_address) {
      const price = realtimeTokenInfo?.pool.price ?? 0
      currentBalanceValue = row.balance * price

      const costBasisHeld = row.balance * row.cost_basis
      currentUnrealized = currentBalanceValue - costBasisHeld

      currentUnrealizedRoi = costBasisHeld > 0 ? (currentUnrealized / costBasisHeld) * 100 : 0
    }

    if (row.balance === 0) {
      return <Badge variant="secondary">SOLD ALL</Badge>
    }

    return (
      <div className="flex flex-col text-xs">
        <Cell value={currentUnrealized} precision={2} signed />
        <Cell value={currentUnrealizedRoi} precision={2} percentage signed />
      </div>
    )
  }

  return null
}

export const columns = [
  columnHelper.display({
    id: "id",
    enableSorting: false,
    cell: ({ row }) => {
      const walletAddresses = Array.isArray(row.original.wallet_address)
        ? row.original.wallet_address
        : [row.original.wallet_address]

      return walletAddresses.length === 1 ? (
        <Identicon string={walletAddresses[0] ?? ""} size={12} simple />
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
                  <p className="text-xs">{formatAddress(address, 3)}</p>
                </div>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      )
    },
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
            <TraderName address={row.original.token_address} type={TraderType.SPOT} />
            <CopyButton size={12} text={row.original.token_address} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unr. PnL",
    cell: ({ row }) => {
      return <UnrealizedPnL row={row.original} />
    },
  }),
  columnHelper.display({
    header: "R. PnL",
    cell: ({ row }) => {
      return <PnL row={row.original} />
    },
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => {
      return <Holdings row={row.original} />
    },
  }),
  columnHelper.display({
    header: "Bought",
    cell: ({ row }) => {
      if ("current_value" in row.original && row.original.total_invested) {
        return (
          <Cell colorCoded={false} value={row.original.total_invested} precision={4} decimals={2} />
        )
      }

      return null
    },
  }),
  columnHelper.display({
    header: "Sold",
    cell: ({ row }) => {
      if ("current_value" in row.original && row.original.sold_usd) {
        return <Cell colorCoded={false} value={row.original.sold_usd} precision={4} decimals={2} />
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
      <div onClick={(e) => e.stopPropagation()}>
        <SellCell
          token={{
            address: row.original.token_address,
            symbol: row.original.token?.symbol ?? "",
            decimals: row.original.decimals,
            image: row.original.token?.image ?? "",
            price: row.original.price ?? 0,
          }}
          walletAddresses={
            Array.isArray(row.original.wallet_address)
              ? row.original.wallet_address
              : [row.original.wallet_address]
          }
        />
      </div>
    ),
  }),
]
