import { createColumnHelper } from "@tanstack/react-table"

import { DevToken } from "node_modules/@shotgun/hooks/src/trade/useDevTokensQuery"

import { Cell } from "~/components/tableCells"

import { getTimeDifference } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<DevToken>()

export const columns = [
  columnHelper.display({
    header: "Rank",
    cell: ({ row }) => <p>{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Created",
    cell: ({ row }) => <p>{getTimeDifference(row.original.created_time)}</p>,
  }),
  columnHelper.display({
    header: "Migrated",
    cell: () => <p></p>,
  }),
  columnHelper.display({
    header: "Liquidity",
    cell: ({ row }) => <Cell value={row.original.liquidity} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "MCap",
    cell: ({ row }) => <Cell value={row.original.liquidity} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "TXs",
    cell: ({ row }) => <p>{row.original.txns}</p>,
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => <Cell value={row.original.volume} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Holders Count",
    cell: ({ row }) => <p>{formatAmount(row.original.holders, { decimals: 0 })}</p>,
  }),
  columnHelper.display({
    header: "Bonding Curve",
    cell: ({ row }) => (
      <div className="flex w-full flex-col gap-1.5">
        <p>{formatPercentage(row.original.bonding_percent)}</p>

        <div className="bg-input h-1 w-full overflow-hidden rounded-full">
          <span
            className="bg-primary flex h-full"
            style={{ width: `${row.original.bonding_percent ?? 0}%` }}
          />
        </div>
      </div>
    ),
  }),
]
