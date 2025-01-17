import { createColumnHelper } from "@tanstack/react-table"

import QuickCopySheet from "~/app/(traders)/perps/[address]/_components/QuickCopySheet"
import { Cell } from "~/components/tableCells"
import { Button, Image } from "~/components/ui"

import { formatAmount } from "~/utils/format"
import { TokenAction } from "../../../types"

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
          <p className="font-bold">{row.original.token.denom}</p>
          <p className="text-[#C7CDDA]">{row.original.token.chain}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({}) => {
      // if (row.original.unrealized_pnl === null && row.original.unrealized_roi === null) {
      //   return <p className="text-[#777E8C]">SELL ALL</p>
      // }

      return (
        <div className="text-end">
          <Cell value={undefined /* row.original.unrealized_pnl */} decimals={2} />
          <Cell
            value={undefined /* row.original.unrealized_roi */}
            percentage
            className="text-xs"
          />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({}) => {
      // if (row.original.realized_pnl === null && row.original.realized_roi === null) {
      //   return <p className="text-[#777E8C]">HODL</p>
      // }

      return (
        <div className="text-end">
          <Cell value={undefined /* row.original.realized_pnl */} decimals={2} />
          <Cell value={undefined /* row.original.realized_roi */} percentage className="text-xs" />
        </div>
      )
    },
  }),
  columnHelper.display({
    header: "Holdings",
    cell: ({}) => (
      <div className="text-end">
        <Cell colorCoded={false} value={undefined} decimals={2} />
        <p className="text-text-muted">{formatAmount(undefined, { abbreviate: true })}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Buy (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.buy_amount} decimals={2} />
        <p className="text-text-muted">
          {row.original.avg_buy_price_sum / (row.original.number_buys + row.original.number_sells)}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sell (Avg.)",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell colorCoded={false} value={row.original.sell_amount} decimals={2} />
        <p className="text-text-muted">
          {row.original.avg_sell_price_sum / (row.original.number_buys + row.original.number_sells)}
        </p>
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
    cell: ({}) => (
      <div className="flex items-center gap-3 text-text-muted" onClick={(e) => e.stopPropagation()}>
        <QuickCopySheet>
          <Button size="sm" variant="outline" className="text-white">
            Buy / Sell
          </Button>
        </QuickCopySheet>
      </div>
    ),
  }),
]
