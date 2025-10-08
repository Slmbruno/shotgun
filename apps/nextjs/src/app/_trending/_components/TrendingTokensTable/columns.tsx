import { createColumnHelper } from "@tanstack/react-table"

import WatchlistButton from "~/app/trade/_components/AssetDialogPopover/SpotSearchTable/WatchlistButton"
import { SpotAvatar } from "~/app/trenches/_components/SpotAvatar"
import TokenSocials from "~/app/trenches/_components/TokenSocials"
import { Cell } from "~/components/tableCells"
import CopyButton from "~/components/ui/CopyButton"

import { CurveStatus, TrendingTokenInfo } from "@shotgun/types/trending"
import { getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import BuyCell from "./BuyCell"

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
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
        <SpotAvatar
          address={row.original.metadata.address}
          token={row.original.metadata.symbol ?? ""}
          market={row.original.pool.market}
          percent={row.original.pool.curve_percent}
          graduated={row.original.metadata.curve_status === CurveStatus.GRADUATED}
          image={row.original.metadata.image ?? undefined}
          size={58}
          devAddress={row.original.metadata.dev_address}
        />
        <div className="flex flex-col gap-2 truncate">
          <div className="flex items-center gap-1">
            <p className="truncate text-base font-medium">{row.original.metadata.symbol} </p>
            <CopyButton text={row.original.metadata.address} size={12} />
            <WatchlistButton data={row.original} />
          </div>

          <TokenSocials key={row.original.metadata.address} data={row.original.metadata} />
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Created",
    cell: ({ row }) => (
      <p className="text-foreground-secondary">
        {getTimeDifference(row.original.metadata.created_time)} ago
      </p>
    ),
  }),
  columnHelper.display({
    header: "Holders",
    cell: ({ row }) => (
      <p className="text-foreground-secondary">
        {formatAmount(row.original.holders.count, { abbreviate: true, decimals: 2 })}
      </p>
    ),
  }),
  columnHelper.display({
    header: "Liquidity",
    cell: ({ row }) => (
      <Cell value={row.original.pool.liquidity / row.original.pool.price} colorCoded={false} />
    ),
  }),
  columnHelper.display({
    header: "MCap",
    cell: ({ row }) => <Cell value={row.original.pool.market_cap} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => <Cell value={row.original.pool.price} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "TXNs",
    cell: ({ row }) => (
      <p>{formatAmount(row.original.pool.txns, { abbreviate: true, precision: 1 })}</p>
    ),
  }),
  columnHelper.display({
    header: "Volume",
    cell: ({ row }) => <Cell value={row.original.pool.volume} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "1m",
    cell: ({ row }) => (
      <Cell value={row.original.stats.price_change?.["1m"] ?? 0} percentage precision={3} signed />
    ),
  }),
  columnHelper.display({
    header: "5m",
    cell: ({ row }) => (
      <Cell value={row.original.stats.price_change?.["5m"] ?? 0} percentage precision={3} signed />
    ),
  }),
  columnHelper.display({
    header: "30m",
    cell: ({ row }) => (
      <Cell value={row.original.stats.price_change?.["30m"] ?? 0} percentage precision={3} signed />
    ),
  }),
  columnHelper.display({
    header: "1h",
    cell: ({ row }) => (
      <Cell value={row.original.stats.price_change?.["1h"] ?? 0} percentage precision={3} signed />
    ),
  }),
  // columnHelper.display({
  //   header: "Audit Log",
  //   cell: ({ row }) => (
  //     <div className="flex gap-2">
  //       <div className="flex flex-col gap-1.5">
  //         <Badge
  //           size="sm"
  //           variant="outline"
  //           className={cn(
  //             "justify-start",
  //             row.original.holders.top_10_percent < 50 ? "text-positive" : "text-destructive"
  //           )}
  //         >
  //           <User2 className="size-3" />
  //           <p className="text-foreground-tertiary">
  //             {formatPercentage(row.original.holders.top_10_percent)}
  //           </p>
  //         </Badge>

  //         <Badge
  //           size="sm"
  //           variant="outline"
  //           className={cn(
  //             "justify-start",
  //             row.original.pool.burnt > 50 ? "text-positive" : "text-destructive"
  //           )}
  //         >
  //           <Flame className="size-3" />
  //           <p className="text-foreground-tertiary">{formatPercentage(row.original.pool.burnt)}</p>
  //         </Badge>
  //       </div>
  //     </div>
  //   ),
  // }),
  columnHelper.display({
    id: "action",
    cell: ({ row }) => (
      <BuyCell
        pageKey={TPageKey.TRENDING}
        token={{
          address: row.original.metadata.address,
          symbol: row.original.metadata.symbol ?? "",
          decimals: row.original.metadata.decimals,
          price: row.original.pool.price,
          image: row.original.metadata.image ?? undefined,
        }}
      />
    ),
  }),
]
