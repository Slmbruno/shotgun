import { createColumnHelper } from "@tanstack/react-table"

import CopyTradeSheet from "~/app/traders/[traderAddress]/_components/CopyTradeSheet"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { formatAmount } from "~/utils/format"
import { TempTokenAction } from "."

const columnHelper = createColumnHelper<TempTokenAction>()

export const columns = [
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Image
          alt=""
          src={row.original.image}
          className="size-8 rounded-full border border-border"
        />
        <div>
          <p className="font-bold">{row.original.name}</p>
          <p className="text-[#C7CDDA]">{row.original.chain}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({ row }) => {
      if (row.original.unrealized_pnl === null && row.original.unrealized_roi === null) {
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
      if (row.original.realized_pnl === null && row.original.realized_roi === null) {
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
        <Cell colorCoded={false} value={row.original.holdings_usd} decimals={2} />
        <p className="text-text-muted">
          {formatAmount(row.original.holdings, { abbreviate: true })}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Buy (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.buy_amount} decimals={2} />
        <p className="text-text-muted">{row.original.avg_buy_price}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sell (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.sell_amount} decimals={2} />
        <p className="text-text-muted">{row.original.avg_sell_price}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "30d Txs ",
    cell: ({ row }) => (
      <div className="text-text-muted">
        <span className="text-[#80C69A]">{row.original.buy_orders}</span>/
        <span className="text-[#E57070]">{row.original.sell_orders}</span>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Actions",
    cell: ({}) => (
      <div className="flex items-center gap-3 text-text-muted" onClick={(e) => e.stopPropagation()}>
        <CopyTradeSheet>
          <button className="px-w py-1 text-green-500">Buy</button>
        </CopyTradeSheet>
        |
        <CopyTradeSheet>
          <button className="px-w py-1 text-red-500">Sell</button>
        </CopyTradeSheet>
      </div>
    ),
  }),
]
