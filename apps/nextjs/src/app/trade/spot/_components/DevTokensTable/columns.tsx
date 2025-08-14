import { createColumnHelper } from "@tanstack/react-table"

import { SpotAvatar } from "~/app/trenches/_components/SpotAvatar"
import { Cell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { CurveStatus, DevTokenInfo } from "@shotgun/types/trending"
import { getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<DevTokenInfo>()

export const columns = [
  columnHelper.display({
    header: "Pair Info",
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <SpotAvatar
          graduated={row.original.metadata.curve_status === CurveStatus.GRADUATED}
          address={row.original.metadata.address}
          market={row.original.pool.market}
          percent={row.original.pool.curve_percent}
          token={row.original.metadata.address}
          image={row.original.metadata.image ?? undefined}
          size={40}
        />
        <div>
          <p className="max-w-24 truncate text-base font-medium group-hover:underline">
            {row.original.metadata.symbol}
          </p>
          <div className="flex items-center gap-1">
            <p className="text-foreground-tertiary text-xs">
              {formatAddress(row.original.metadata.address, 3)}
            </p>
            <CopyButton text={row.original.metadata.address} size={12} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Created",
    cell: ({ row }) => <p>{getTimeDifference(row.original.metadata.created_time ?? 0)} ago</p>,
  }),
  columnHelper.display({
    header: "Migrated",
    cell: ({ row }) => (
      <Badge
        variant={
          row.original.metadata.curve_status === CurveStatus.GRADUATED ? "positive" : "destructive"
        }
      >
        {row.original.metadata.curve_status === CurveStatus.GRADUATED ? "Yes" : "No"}
      </Badge>
    ),
  }),
  columnHelper.display({
    header: "Liquidity",
    cell: ({ row }) => <Cell value={row.original.pool.liquidity} colorCoded={false} decimals={2} />,
  }),
  columnHelper.display({
    header: "MCap",
    cell: ({ row }) => (
      <Cell value={row.original.pool.market_cap} colorCoded={false} decimals={2} />
    ),
  }),
  columnHelper.display({
    header: "MCap ATH",
    cell: ({ row }) =>
      row.original.ath ? (
        <div className="flex w-full flex-col gap-1.5">
          <Cell value={row.original.ath.highest_market_cap} colorCoded={false} decimals={2} />

          <div className="bg-foreground/20 h-1 w-full overflow-hidden rounded-full">
            <span
              className="bg-foreground-tertiary flex h-full"
              style={{
                width: `${
                  (row.original.pool.market_cap / row.original.ath.highest_market_cap) * 100
                }%`,
              }}
            />
          </div>
        </div>
      ) : (
        <></>
      ),
  }),
  columnHelper.display({
    header: "Txns",
    cell: ({ row }) => <p>{formatAmount(row.original.pool.txns, { decimals: 0 })}</p>,
  }),
  columnHelper.display({
    header: "Volume 24h",
    cell: ({ row }) => <Cell value={row.original.pool.volume} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "B. Curve",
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
