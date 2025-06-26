import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"

import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { SpotTradingTradeWithMaxValue } from "."

const columnHelper = createColumnHelper<SpotTradingTradeWithMaxValue>()

export const columns = [
  columnHelper.display({
    header: "Amount",
    cell: ({ row }) => (
      <div className={cn("flex size-full items-center bg-gradient-to-r")}>
        <span
          style={{ width: `${(row.original.volume_usd / row.original.maxValue) * 100}%` }}
          className={cn(
            "absolute top-0 left-0 h-full bg-gradient-to-r",
            row.original.kind === "buy"
              ? "from-positive/[0.01] to-positive/10"
              : "from-destructive/[0.01] to-destructive/10"
          )}
        />
        <Cell
          value={row.original.volume_usd}
          precision={4}
          className={cn(row.original.kind === "buy" ? "text-positive" : "text-destructive")}
        />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => <Cell value={row.original.price_usd} colorCoded={false} precision={3} />,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <p>{formatAddress(row.original.wallet, 1)}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Age",
    cell: ({ row }) => <p>{getTimeDifference(row.original.time / 1000)}</p>,
  }),
]
