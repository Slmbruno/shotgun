import { createColumnHelper } from "@tanstack/react-table"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { formatAmount } from "@shotgun/utils/format"

import { env } from "~/env"
import { TempTokenAction } from "."

const columnHelper = createColumnHelper<TempTokenAction>()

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
          <p className="font-bold">{row.original.token.denom}</p>
          <p className="text-[#C7CDDA]">{row.original.chain}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({ row }) => {
      if (env.NEXT_PUBLIC_DEV_ENV !== "true")
        if (row.original.unrealized_pnl === null && row.original.unrealized_roi === null) {
          return <p className="text-[#777E8C]">SELL ALL</p>
        }

      return (
        <div className="text-end">
          <Cell
            value={env.NEXT_PUBLIC_DEV_ENV === "true" ? undefined : row.original.unrealized_pnl}
            decimals={2}
          />
          <Cell
            value={env.NEXT_PUBLIC_DEV_ENV === "true" ? undefined : row.original.unrealized_roi}
            percentage
            className="text-xs"
          />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({ row }) => {
      if (env.NEXT_PUBLIC_DEV_ENV === "false")
        if (row.original.realized_pnl === null && row.original.realized_roi === null) {
          return <p className="text-[#777E8C]">HODL</p>
        }

      return (
        <div className="text-end">
          <Cell value={row.original.realized_pnl} decimals={2} />
          <Cell
            value={env.NEXT_PUBLIC_DEV_ENV === "true" ? undefined : row.original.realized_roi}
            percentage
            className="text-xs"
          />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell
          colorCoded={false}
          value={env.NEXT_PUBLIC_DEV_ENV === "true" ? undefined : row.original.holdings_usd}
          decimals={2}
        />
        <p className="text-text-muted">
          {formatAmount(env.NEXT_PUBLIC_DEV_ENV === "true" ? undefined : row.original.holdings, {
            abbreviate: true,
          })}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Buy (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.buy_avg} decimals={2} />
        <p className="text-text-muted">
          {env.NEXT_PUBLIC_DEV_ENV === "true" ? "--/--" : row.original.avg_sell_price}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sell (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.sell_avg} decimals={2} />
        <p className="text-text-muted">{row.original.avg_sell_price}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "30d Txs ",
    cell: ({ row }) => (
      <div className="text-text-muted">
        <span className="text-[#80C69A]">{row.original.number_buys}</span>/
        <span className="text-[#E57070]">{row.original.number_sells}</span>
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
