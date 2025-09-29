/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { TrendingTokenInfo } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"

import WatchlistButton from "./WatchlistButton"

const columnHelper = createColumnHelper<TrendingTokenInfo>()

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
      <div className="text-foreground-secondary flex items-center">
        <WatchlistButton data={row.original} />

        <Image
          className="mr-1.5 ml-3 size-4 rounded-full border"
          alt=""
          src={row.original.metadata.image ? row.original.metadata.image : undefined}
        />

        <p className="group-hover:text-foreground text-xs group-hover:underline">
          {row.original.metadata.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "M Cap",
    cell: ({ row }) => (
      <Cell
        value={row.original.pool.market_cap}
        decimals={2}
        colorCoded={false}
        className="text-foreground-secondary"
      />
    ),
  }),
  columnHelper.display({
    header: "Last Price",
    cell: ({ row }) => (
      <Cell
        value={row.original.pool.price}
        colorCoded={false}
        precision={2}
        className="text-foreground-secondary"
      />
    ),
  }),
  columnHelper.display({
    header: "24h Change",
    cell: ({ row }) => {
      console.log(row.original)
      if (row.original.stats.price_change?.["24h"])
        return (
          <Cell
            value={row.original.stats.price_change["24h"] * 100}
            percentage
            precision={2}
            decimals={2}
            signed
          />
        )
    },
  }),

  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => (
      <Cell
        value={row.original.pool.volume}
        colorCoded={false}
        className="text-foreground-secondary"
      />
    ),
  }),
  columnHelper.display({
    header: "Holders",
    cell: ({ row }) => (
      <p className="text-foreground-secondary">
        {formatAmount(row.original.holders.count, { abbreviate: true, precision: 2 })}
      </p>
    ),
  }),
]
