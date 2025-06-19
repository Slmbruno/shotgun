import { createColumnHelper } from "@tanstack/react-table"

import { SpotTradingTrade } from "node_modules/@shotgun/hooks/src/trade/useTokenTradesQuery"

import { Cell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"

import { getTimeDifference } from "@shotgun/utils"

const columnHelper = createColumnHelper<SpotTradingTrade>()

export const columns = [
  columnHelper.display({
    header: "Age",
    cell: ({ row }) => <p>{getTimeDifference(row.original.time)}</p>,
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge
        variant={row.original.type === "buy" ? "positive" : "destructive"}
        className="font-medium"
      >
        {row.original.type === "buy" ? "BUY" : "SELL"}
      </Badge>
    ),
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => <Cell value={row.original.price_usd} colorCoded={false} precision={2} />,
  }),

  columnHelper.display({
    header: "Token Amount",
    cell: ({ row }) => <Cell value={row.original.amount} colorCoded={false} precision={2} />,
  }),
  columnHelper.display({
    header: "Total USD",
    cell: ({ row }) => (
      <div className="flex flex-col gap-1 text-end">
        <Cell value={row.original.volume} decimals={2} className="text-base font-medium" />
        <Cell
          value={row.original.volume_sol}
          decimals={2}
          percentage
          className="text-xs opacity-60"
        />
      </div>
    ),
  }),

  columnHelper.display({
    header: "TRADERS",
    cell: ({ row }) => <p>{row.original.wallet}</p>,
  }),
]
