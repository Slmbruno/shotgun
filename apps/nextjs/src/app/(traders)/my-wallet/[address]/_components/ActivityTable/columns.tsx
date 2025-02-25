import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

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
        <div className="flex items-center gap-2">
          <p className="font-bold">{row.original.name}</p>
          <CopyButton text={row.original.name} />
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Total USD",
    cell: ({ row }) => <Cell value={row.original.holdings} />,
  }),
  columnHelper.display({
    header: "Amount",
    cell: () => (
      <div className="text-end text-muted-foreground">
        <Cell value={1000000} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Price",
    cell: () => <Cell value={0.02394} />,
  }),
  columnHelper.display({
    header: "Profit",
    cell: () => <Cell value={720.88} />,
  }),
  columnHelper.display({
    header: "Age",
    cell: () => <p>1d ago</p>,
  }),
  columnHelper.display({
    id: "share",
    cell: () => <p>Share</p>,
  }),
]
