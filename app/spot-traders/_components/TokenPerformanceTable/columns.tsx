import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { formatAmount } from "~/utils/format"
import { TokenAction } from "../../types"

const columnHelper = createColumnHelper<TokenAction>()

export const columns = [
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex gap-2 text-red-500">
        <Image alt="" src={""} className="size-8 rounded-full border border-border" />
        <div>
          <p className="font-bold">{row.original.token_address}</p>
          <p className="text-xs text-text-muted">Curr. price: ${formatAmount(0)}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({}) => (
      <div className="text-end text-red-500">
        <Cell value={0} decimals={2} />
        <Cell percentage value={123} className="text-xs" />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({}) => (
      <div className="text-end text-red-500">
        <Cell value={0} decimals={2} />
        <Cell percentage value={123} className="text-xs" />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.current_amount} decimals={2} />
        <p className="text-text-muted">{formatAmount(123000, { abbreviate: true })}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Buy (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.avg_buy_price_sum} decimals={2} />
        <p className="text-text-muted">{row.original.avg_buy_price_sum}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sell (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.avg_sell_price_sum} decimals={2} />
        <p className="text-text-muted">$0.011</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "30d Txs ",
    cell: ({ row }) => (
      <div className="text-text-muted">
        <span className="text-[#80C69A]">{row.original.buy_amount}</span>/
        <span className="text-[#E57070]">{row.original.sell_amount}</span>
      </div>
    ),
  }),
]
