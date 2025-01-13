import { createColumnHelper } from "@tanstack/react-table"
import { Timer } from "lucide-react"

import CopyTradeSheet from "~/app/traders/[traderAddress]/_components/CopyTradeSheet"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { cn } from "~/utils"
import { formatAmount } from "~/utils/format"
import { TempTokenAction } from "."

const columnHelper = createColumnHelper<TempTokenAction>()

export const columns = [
  columnHelper.display({
    header: () => <Timer size={12} />,
    id: "timer",
    cell: ({}) => <p className="text-text-secondary">1D</p>,
  }),

  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <div
        className={cn(
          "w-full rounded-full px-1.5 py-0.5 text-center font-bold",
          row.original.buy_orders > row.original.sell_orders
            ? "bg-[#60CA8B]/10 text-[#60CA8B]"
            : "bg-[#E9595C]/10 text-[#E9595C]"
        )}
      >
        {row.original.buy_orders > row.original.sell_orders ? "BUY" : "SELL"}
      </div>
    ),
  }),
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Image
          alt=""
          src={row.original.image}
          className="size-8 rounded-full border border-border"
        />
        <p className="font-bold">{row.original.name}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Total USD",
    cell: ({ row }) => (
      <Cell
        value={
          row.original.buy_orders > row.original.sell_orders
            ? row.original.buy_amount
            : row.original.sell_amount
        }
        colorCoded={false}
      />
    ),
  }),
  columnHelper.display({
    header: "Token Amount",
    cell: ({ row }) => <p>{formatAmount(row.original.holdings, { abbreviate: true })}</p>,
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => (
      <Cell
        value={
          row.original.buy_orders > row.original.sell_orders
            ? row.original.avg_buy_price
            : row.original.avg_sell_price
        }
        precision={5}
        colorCoded={false}
      />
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
