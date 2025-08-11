import { createColumnHelper } from "@tanstack/react-table"

import { Image, ImagesStack, Separator } from "~/components/ui"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { MarketGlobalStats } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<MarketGlobalStats>()

export const columns = [
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-[6px]">
        <Image
          alt=""
          className="border-background-surface2 size-3 rounded-full border"
          src={row.original.aggregate_by === "TOKEN" ? (row.original.token.image ?? undefined) : ""}
        />
        <p>{row.original.aggregate_by === "TOKEN" ? row.original.token.denom : ""}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Markets",
    cell: ({ row }) =>
      row.original.aggregate_by === "TOKEN" ? (
        <ImagesStack images={row.original.protocols.map((e) => PERPS_PROTOCOLS[e].image)} />
      ) : (
        <>--/--</>
      ),
  }),
  columnHelper.display({
    header: "Size",
    cell: ({ row }) => (
      <div>
        <p>
          {formatAmount(row.original.long_total_volume + row.original.short_total_volume, {
            abbreviate: true,
          })}
        </p>
        <p className="text-foreground-tertiary">
          {row.original.long_total_count + row.original.short_total_count} Traders
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => (
      <p>
        {formatAmount(row.original.long_total_volume + row.original.short_total_volume, {
          abbreviate: true,
        })}
      </p>
    ),
  }),
  columnHelper.display({
    header: "Traders",
    cell: ({ row }) => <p>{row.original.long_total_count + row.original.short_total_count}</p>,
  }),
  columnHelper.display({
    header: "Sentiment",
    cell: ({ row }) => {
      const { short_total_volume, long_total_volume } = row.original

      const isShort = short_total_volume > long_total_volume

      const biggestPercentage = isShort ? short_total_volume : long_total_volume

      return (
        <div className="flex items-center gap-1">
          <p>
            {formatPercentage(
              (biggestPercentage * 100) / (short_total_volume + long_total_volume),
              { decimals: 0 }
            )}
          </p>

          <Separator orientation="vertical" className="h-3" />

          <p className={cn(isShort ? "text-destructive" : "text-positive")}>
            {isShort ? "Short" : "Long"}
          </p>
        </div>
      )
    },
  }),
]
