/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { createColumnHelper } from "@tanstack/react-table"
import { StarIcon } from "lucide-react"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { TrendingToken } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TrendingToken>()

export const calculateTimeElapsed = (updatedAt: number) => {
  const updatedDate = new Date(updatedAt)
  const now = new Date()

  const diffInSeconds = Math.floor((Number(now) - Number(updatedDate)) / 1000)

  const times = [
    { label: "year", seconds: 60 * 60 * 24 * 365 },
    { label: "month", seconds: 60 * 60 * 24 * 30 },
    { label: "week", seconds: 60 * 60 * 24 * 7 },
    { label: "day", seconds: 60 * 60 * 24 },
    { label: "hour", seconds: 60 * 60 },
    { label: "m", seconds: 60 },
    { label: "s", seconds: 1 },
  ]

  for (const time of times) {
    const interval = Math.floor(diffInSeconds / time.seconds)
    if (interval >= 1) {
      return `${interval}${time.label}`
    }
  }

  return "just now"
}

export const columns = [
  columnHelper.display({
    header: "Trending Tokens",
    cell: ({ row }) => (
      <div className="flex items-center">
        <StarIcon className="stroke-muted-foreground size-3" />

        <Image
          className="border-border mr-1.5 ml-3 size-4 rounded-full border"
          alt=""
          src={row.original.metadata.image ? row.original.metadata.image : undefined}
        />

        <p className="text-xs underline">{row.original.metadata.symbol}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "MCap",
    cell: ({ row }) => <Cell value={row.original.pool.market_cap} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Last Price",
    cell: ({ row }) => <Cell value={row.original.stats.price} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "24h Change",
    cell: ({ row }) => (
      <Cell value={row.original.stats.price_change["24h"]} className="text-red-500" />
    ),
  }),

  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => (
      <Cell value={row.original.pool.volume} colorCoded={false} className="text-red-500" />
    ),
  }),
  columnHelper.display({
    header: "Holders",
    cell: ({ row }) => {
      return formatAmount(row.original.stats.holders, { decimals: 0, abbreviate: true })
    },
  }),
]
