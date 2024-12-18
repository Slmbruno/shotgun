import { createColumnHelper } from "@tanstack/react-table"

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
        <Image alt="" src={""} className="size-8 rounded-full border border-border" />
        <div>
          <p className="font-bold">{row.original.name}</p>
          <p className="text-[#C7CDDA]">{row.original.chain}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({ row }) => (
      <div className="text-end text-red-500">
        <Cell value={row.original.unrealized_pnl} decimals={2} />
        <Cell percentage value={123} className="text-xs" />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({ row }) => (
      <div className="text-end text-red-500">
        <Cell value={row.original.realized_pnl} decimals={2} />
        <Cell percentage value={123} className="text-xs" />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.holdings} decimals={2} />
        <p className="text-text-muted">{formatAmount(123000, { abbreviate: true })}</p>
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
]
