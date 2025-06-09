/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { createColumnHelper } from "@tanstack/react-table"
import { Globe, Pill, Telescope, Twitter } from "lucide-react"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { cn } from "@shotgun/utils"
import { formatAddress, formatPercentage } from "@shotgun/utils/format"

import { Gem } from "~/app/(_qa-testing)/hunt-gems/types"

const columnHelper = createColumnHelper<Gem>()

export const calculateTimeElapsed = (updatedAt: string) => {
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
  //   columnHelper.display({
  // header: "#",
  // cell: ({ row }) => <FavoritesCell data={row.original} />,
  //   }),
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Image
          className="size-8 rounded-full"
          alt=""
          src={row.original.baseAsset.icon || undefined}
        />
        <div className="truncate">
          <div className="flex items-center gap-1">
            <p className="truncate">
              {row.original.baseAsset.symbol}{" "}
              <span className="text-muted-foreground truncate">{row.original.baseAsset.name}</span>
            </p>
            <CopyButton text={row.original.baseAsset.id} size={12} />
          </div>

          <div className="flex items-center gap-1">
            <p className="text-muted-foreground">{formatAddress(row.original.baseAsset.id)}</p>
            <a
              target="_blank"
              rel="noopener,noreferer"
              href={`https://pump.fun/coin/${row.original.baseAsset.id}`}
            >
              <Pill className="stroke-muted-foreground size-3" />
            </a>
            {row.original.baseAsset.twitter && (
              <a target="_blank" rel="noopener,noreferer" href={row.original.baseAsset.twitter}>
                <Twitter className="stroke-muted-foreground size-3" />
              </a>
            )}
            {row.original.baseAsset.telegram && (
              <a target="_blank" rel="noopener,noreferer" href={row.original.baseAsset.telegram}>
                <Telescope className="stroke-muted-foreground size-3" />
              </a>
            )}
            {row.original.baseAsset.website && (
              <a target="_blank" rel="noopener,noreferer" href={row.original.baseAsset.website}>
                <Globe className="stroke-muted-foreground size-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Age",
    cell: ({ row }) => <p>{calculateTimeElapsed(row.original.createdAt)}</p>,
  }),
  columnHelper.display({
    header: "Liq",
    cell: ({ row }) => <Cell value={row.original.liquidity} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "5m Txs",
    cell: ({ row }) => (
      <p>{(row.original.stats5m.numBuys ?? 0) + (row.original.stats5m.numSells ?? 0)}</p>
    ),
  }),
  columnHelper.display({
    header: "5m Vol",
    cell: ({ row }) => <Cell value={row.original.stats5m.buyVolume} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => <Cell value={row.original.baseAsset.nativePrice} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "5m %",
    cell: ({ row }) => <Cell value={row.original.stats5m.priceChange} percentage />,
  }),
  columnHelper.display({
    header: "1h %",
    cell: ({ row }) => <Cell value={row.original.stats1h.priceChange} percentage />,
  }),
  columnHelper.display({
    header: "24h %",
    cell: ({ row }) => <Cell value={row.original.stats24h.priceChange} percentage />,
  }),
  columnHelper.display({
    header: "Degen Audit",
    cell: ({ row }) => (
      <div className="flex gap-2">
        <div
          className={cn(
            row.original.audit.mintAuthorityDisabled ? "text-positive" : "text-destructive"
          )}
        >
          <p>{row.original.audit.mintAuthorityDisabled ? "Yes" : "No"}</p>{" "}
          <p className="text-muted-foreground">MintAuth</p>
        </div>
        <div
          className={cn(
            row.original.audit.freezeAuthorityDisabled ? "text-positive" : "text-destructive"
          )}
        >
          <p>{row.original.audit.freezeAuthorityDisabled ? "Yes" : "No"}</p>{" "}
          <p className="text-muted-foreground">FreezeAuth</p>
        </div>
        <div
          className={cn(
            row.original.audit.lpBurnedPercentage ? "text-positive" : "text-destructive"
          )}
        >
          <p>{formatPercentage(row.original.audit.lpBurnedPercentage)}</p>
          <p className="text-muted-foreground">LPBurnt</p>
        </div>
        <div
          className={cn(
            row.original.audit.topHoldersPercentage ? "text-positive" : "text-destructive"
          )}
        >
          <p>{row.original.audit.topHoldersPercentage ? "Yes" : "No"}</p>
          <p className="text-muted-foreground">Top10</p>
        </div>
      </div>
    ),
  }),
]
