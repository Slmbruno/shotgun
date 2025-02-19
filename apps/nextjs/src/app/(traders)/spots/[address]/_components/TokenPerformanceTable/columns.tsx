import { createColumnHelper } from "@tanstack/react-table"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { TokenAction } from "@shotgun/types/spots"
import { formatAmount } from "@shotgun/utils/format"

import { env } from "~/env"

const columnHelper = createColumnHelper<TokenAction>()

export const columns = [
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Image
          alt=""
          src={row.original.token.image}
          className="size-8 rounded-full border border-border"
        />
        <div>
          <div className="flex items-center gap-1">
            <p className="font-bold">{row.original.token.denom}</p>
            <CopyButton size={12} text={row.original.token.token_address} />
          </div>

          <p className="text-[#C7CDDA]">{row.original.token.chain}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({ row }) => {
      if (row.original.unrealized_pnl === 0 && row.original.unrealized_roi === 0) {
        return <p className="text-[#777E8C]">SELL ALL</p>
      }

      return (
        <div className="text-end">
          <Cell value={row.original.unrealized_pnl} decimals={2} />
          <Cell value={row.original.unrealized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({ row }) => {
      if (row.original.realized_pnl === 0 && row.original.realized_roi === 0) {
        return <p className="text-[#777E8C]">HODL</p>
      }

      return (
        <div className="text-end">
          <Cell value={row.original.realized_pnl} decimals={2} />
          <Cell value={row.original.realized_roi} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.holdings_in_usd} decimals={2} />
        <p className="text-text-muted">
          {formatAmount(row.original.holdings_amount, { abbreviate: true })}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Buy (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.buy_avg_amount} decimals={2} />
        <Cell
          colorCoded={false}
          value={row.original.buy_avg_price}
          decimals={2}
          className="text-text-muted"
        />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sell (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.sell_avg_amount} decimals={2} />
        <Cell
          colorCoded={false}
          value={row.original.sell_avg_price}
          decimals={2}
          className="text-text-muted"
        />
      </div>
    ),
  }),
  columnHelper.display({
    header: "30d Txs ",
    cell: ({ row }) => (
      <div className="text-text-muted">
        <span className="text-[#80C69A]">
          {formatAmount(
            env.NEXT_PUBLIC_DEV_ENV === "true"
              ? row.original.thirty_day_txs.buy
              : row.original.number_buys,
            { decimals: 0 }
          )}
        </span>
        /
        <span className="text-[#E57070]">
          {formatAmount(
            env.NEXT_PUBLIC_DEV_ENV === "true"
              ? row.original.thirty_day_txs.buy
              : row.original.number_sells,
            { decimals: 0 }
          )}
        </span>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Actions",
    cell: () => (
      <div className="flex items-center gap-3 text-text-muted" onClick={(e) => e.stopPropagation()}>
        <CopyTradeSheet>
          <BuySellDialog />
        </CopyTradeSheet>
      </div>
    ),
  }),
]
