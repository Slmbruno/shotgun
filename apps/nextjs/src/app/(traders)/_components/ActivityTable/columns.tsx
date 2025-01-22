import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { cn } from "@shotgun/utils"

import { TempTokenAction } from "."

const columnHelper = createColumnHelper<TempTokenAction>()

export const columns = [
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
        <Image alt="" src={""} className="size-8 rounded-full border border-border" />
        <div>
          <p className="font-bold">{row.original.name}</p>
          <p className="text-[#C7CDDA]">Current Price: $13.32</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Total USD",
    cell: ({ row }) => (
      <div className="text-end text-text-muted">
        <Cell value={row.original.holdings} colorCoded={false} />
        <p className="text-[#C7CDDA]">$0.02</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Amount",
    cell: ({ row }) => (
      <div className="text-end text-text-muted">
        <Cell value={row.original.holdings} colorCoded={false} />
        <Cell value={12.32} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => (
      <div className="text-end text-text-muted">
        <Cell value={row.original.holdings} colorCoded={false} />
        <Cell value={12.32} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Profit",
    cell: ({ row }) => (
      <div className="text-end text-text-muted">
        <Cell value={row.original.holdings} colorCoded={false} />
        <Cell value={12.32} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Time",
    cell: () => <p></p>,
  }),
  columnHelper.display({
    header: "CopyTrade Hash",
    cell: () => <p></p>,
  }),
]
