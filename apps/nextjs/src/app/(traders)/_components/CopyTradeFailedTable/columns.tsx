import { createColumnHelper } from "@tanstack/react-table"

import { Image } from "~/components/ui"

import { cn } from "@shotgun/utils"

import { TempTokenAction } from "."

const columnHelper = createColumnHelper<TempTokenAction>()

export const columns = [
  columnHelper.display({
    header: "Token",
    cell: () => (
      <div className="flex items-center gap-2">
        <Image alt="" src={""} className="border-border size-8 rounded-full border" />
        <p className="font-bold">Farmscape</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <div
        className={cn(
          "w-full rounded-full px-1.5 py-0.5 text-center font-bold",
          row.original.buy_orders > row.original.sell_orders
            ? "bg-positive/10 text-positive"
            : "bg-destructive/10 text-destructive"
        )}
      >
        BUY
      </div>
    ),
  }),
  columnHelper.display({
    header: "Time",
    cell: () => <p>56 min ago</p>,
  }),
  columnHelper.display({
    header: "Amount",
    cell: () => <p className="text-green-300">0.1 SOL</p>,
  }),
  columnHelper.display({
    header: "Failure Reason",
    cell: () => <p className="text-red-300">Insufficient</p>,
  }),
  columnHelper.display({
    header: "CopyTrade Hash",
    cell: () => <p>--/--</p>,
  }),
]
