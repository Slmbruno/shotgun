/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import NextImage from "next/image"
import { createColumnHelper } from "@tanstack/react-table"
import { Flame, Globe, Pill, Search, Star, User2 } from "lucide-react"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { TrendingToken } from "@shotgun/types/trending"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import BuyCell from "./BuyCell"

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
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Image
          className="border-border size-14 rounded-full border"
          alt=""
          src={row.original.metadata.image ? row.original.metadata.image : undefined}
        />
        <div className="flex flex-col gap-2 truncate">
          <div className="flex items-center gap-1">
            <p className="truncate text-base font-medium">{row.original.metadata.symbol} </p>
            <CopyButton text={row.original.address} size={12} />
            <Star className="stroke-destructive size-3" />
          </div>

          <div className="flex items-center gap-1">
            {row.original.metadata.twitter && (
              <a target="_blank" rel="noopener,noreferer" href={row.original.metadata.twitter}>
                <NextImage
                  src="/X.svg"
                  className="fill-primary size-3"
                  alt="logo"
                  width={12}
                  height={12}
                />
              </a>
            )}

            {row.original.metadata.website && (
              <a target="_blank" rel="noopener,noreferer" href={row.original.metadata.website}>
                <Globe className="stroke-muted-foreground size-3" />
              </a>
            )}

            {row.original.address.endsWith("pump") && (
              <a
                target="_blank"
                rel="noopener,noreferer"
                href={`https://pump.fun/coin/${row.original.address}`}
              >
                <Pill className="stroke-muted-foreground size-3" />
              </a>
            )}
            {row.original.metadata.telegram && (
              <a target="_blank" rel="noopener,noreferer" href={row.original.metadata.telegram}>
                <NextImage
                  src="/Telegram.png"
                  className="stroke-muted-foreground size-3"
                  alt="logo"
                  width={12}
                  height={12}
                />
              </a>
            )}

            <a
              target="_blank"
              rel="noopener,noreferer"
              // href={`https://x.com/search?q=(${row.original.metadata.symbol} OR ${row.original.address})&src=typed_query&f=live`}
              href={`https://x.com/search?q=${row.original.metadata.symbol}&src=typed_query&f=live`}
              className="text-muted-foreground! flex items-center text-xs"
            >
              <Search className="size-3" /> TT
            </a>

            <a
              target="_blank"
              rel="noopener,noreferer"
              className="text-muted-foreground! flex items-center text-xs"
              href={`https://x.com/search?q=${row.original.address}&src=typed_query&f=live`}
            >
              <Search className="size-3" /> CA
            </a>
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Created",
    cell: ({ row }) => (
      <p className="text-muted-foreground">
        {getTimeDifference(row.original.metadata.created_time)}
      </p>
    ),
  }),
  columnHelper.display({
    header: "Liquidity",
    cell: ({ row }) => (
      <div>
        <div className="flex items-center gap-1">
          <Image className="size-3 rounded-full" alt="" src={"/SOL.jpg"} />
          <Cell value={row.original.pool.liquidity} colorCoded={false} className="font-medium" />
        </div>
        <p className="text-muted-foreground text-xs">
          {formatAmount(row.original.pool.liquidity / row.original.stats.price, {
            abbreviate: true,
          })}
        </p>
      </div>
    ),
  }),
  // columnHelper.display({
  //   header: "Initial Liquidity",
  //   cell: ({ row }) => (
  //     <div className="text-destructive!">
  //       <div className="flex items-center gap-1">
  //         <Image className="size-3 rounded-full" alt="" src={"/SOL.jpg"} />
  //         <Cell value={row.original.pool.liquidity} colorCoded={false} className="font-medium" />
  //       </div>
  //       <p className="text-xs">
  //         {formatAmount(row.original.pool.liquidity / row.original.stats.price, {
  //           abbreviate: true,
  //         })}
  //       </p>
  //     </div>
  //   ),
  // }),
  columnHelper.display({
    header: "MCap",
    cell: ({ row }) => <Cell value={row.original.pool.market_cap} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => <Cell value={row.original.stats.price} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Txs",
    cell: ({ row }) => (
      <div>
        <p>{row.original.stats.transactions}</p>
        <p className="text-muted-foreground text-xs">
          <span className="text-positive-foreground">{row.original.stats.buys}</span>/
          <span className="text-destructive-foreground">{row.original.stats.sells}</span>
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => (
      <Cell value={row.original.pool.volume} colorCoded={false} className="text-red-500" />
    ),
  }),
  columnHelper.display({
    header: "1m",
    cell: ({ row }) => (
      <Cell
        value={row.original.stats.price_change["1m"]}
        percentage
        decimals={3}
        className="text-red-500"
      />
    ),
  }),
  columnHelper.display({
    header: "5m",
    cell: ({ row }) => (
      <Cell
        value={row.original.stats.price_change["5m"]}
        percentage
        decimals={3}
        className="text-red-500"
      />
    ),
  }),
  columnHelper.display({
    header: "30m",
    cell: ({ row }) => (
      <Cell
        value={row.original.stats.price_change["30m"]}
        percentage
        decimals={3}
        className="text-red-500"
      />
    ),
  }),
  columnHelper.display({
    header: "1h",
    cell: ({ row }) => (
      <Cell
        value={row.original.stats.price_change["1h"]}
        percentage
        decimals={3}
        className="text-red-500"
      />
    ),
  }),
  columnHelper.display({
    header: "Audit Log",
    cell: ({ row }) => (
      <div className="flex gap-2">
        <div className="flex flex-col gap-1.5">
          <Badge
            size="sm"
            variant="outline"
            className={cn(
              "justify-start",
              row.original.pool.top_10 < 50 ? "text-positive" : "text-destructive"
            )}
          >
            <User2 className="size-3" />
            <p className="text-muted-foreground">{formatPercentage(row.original.pool.top_10)}</p>
          </Badge>

          <Badge
            size="sm"
            variant="outline"
            className={cn(
              "justify-start",
              row.original.pool.burnt > 50 ? "text-positive" : "text-destructive"
            )}
          >
            <Flame className="size-3" />
            <p className="text-muted-foreground">{formatPercentage(row.original.pool.burnt)}</p>
          </Badge>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    id: "action",
    cell: ({ row }) => <BuyCell address={row.original.address} pageKey={TPageKey.TRENDING} />,
  }),
]
