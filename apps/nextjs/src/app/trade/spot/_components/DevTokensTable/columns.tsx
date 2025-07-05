import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"

import { TokenInfo } from "@shotgun/types/trending"
import { getTimeDifference } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TokenInfo>()

export const columns = [
  columnHelper.display({
    header: "Rank",
    cell: ({ row }) => <p>{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Created",
    cell: ({ row }) => <p>{getTimeDifference(row.original.metadata.created_time ?? 0)}</p>,
  }),
  columnHelper.display({
    header: "Migrated",
    cell: ({ row }) => (
      <Badge variant={row.original.pool.curve_percent ? "positive" : "destructive"}>
        {row.original.pool.curve_percent ? "Yes" : "No"}
      </Badge>
    ),
  }),
  columnHelper.display({
    header: "Liquidity",
    cell: ({ row }) => <Cell value={row.original.pool.liquidity} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "MCap",
    cell: ({ row }) => <Cell value={row.original.pool.market_cap} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "TXs",
    cell: ({ row }) => <p>{row.original.pool.txns}</p>,
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => <Cell value={row.original.pool.volume} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Holders Count",
    cell: () => (
      <p className="text-red-500">
        --{/* {formatAmount(row.original.pool.holders, { decimals: 0 })} */}
      </p>
    ),
  }),
  columnHelper.display({
    header: "Bonding Curve",
    cell: ({ row }) => (
      <div className="flex w-full flex-col gap-1.5">
        <p>{formatPercentage(row.original.pool.curve_percent)}</p>

        <div className="bg-input h-1 w-full overflow-hidden rounded-full">
          <span
            className="bg-primary flex h-full"
            style={{ width: `${row.original.pool.curve_percent}%` }}
          />
        </div>
      </div>
    ),
  }),
]
