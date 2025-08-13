import { useState } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetTokenStats } from "@shotgun/hooks/trade"

import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { solanaApiBaseUrl } from "~/constants"

const VolumeInsightsSkeleton = () => <Skeleton className="flex h-5 w-full" />

const VolumeInsights = ({ tokenAddress }: { tokenAddress: string }) => {
  const [timeframe, setTimeframe] = useState<TrendingTokenTimeframe>("24h")

  const { formatCurrency } = useCurrencyFormatter()

  const { data: stats24h, isLoading: isLoading24h } = useGetTokenStats(solanaApiBaseUrl, {
    token: tokenAddress,
    timeframe: "24h",
  })

  const { data: stats, isLoading } = useGetTokenStats(solanaApiBaseUrl, {
    token: tokenAddress,
    timeframe: timeframe,
  })

  return (
    <div className="flex flex-col gap-4 px-3 py-4">
      <div className="grid grid-cols-4 gap-2">
        <button
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "5m",
          })}
          onClick={() => setTimeframe("5m")}
        >
          <p className="text-xs">5m</p>

          {isLoading24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={stats24h?.price_change["5m"]}
              percentage
              decimals={1}
              className="font-medium"
            />
          )}
        </button>

        <button
          onClick={() => setTimeframe("1h")}
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "1h",
          })}
        >
          <p className="text-xs">1h</p>
          {isLoading24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={stats24h?.price_change["1h"]}
              percentage
              decimals={1}
              className="font-medium"
            />
          )}
        </button>

        <button
          onClick={() => setTimeframe("6h")}
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "6h",
          })}
        >
          <p className="text-xs">6h</p>
          {isLoading24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={stats24h?.price_change["6h"]}
              percentage
              decimals={1}
              className="font-medium"
            />
          )}
        </button>

        <button
          onClick={() => setTimeframe("24h")}
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "24h",
          })}
        >
          <p className="text-xs">24h</p>
          {isLoading24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={stats24h?.price_change["24h"]}
              percentage
              decimals={1}
              className="font-medium"
            />
          )}
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-10 gap-1">
          <div className="col-span-2">
            <p className="text-foreground-tertiary">Vol</p>
            {isLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <Cell value={stats?.volume} colorCoded={false} decimals={1} />
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-foreground-tertiary">Buys</p>
            {isLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-positive">
                <span>{formatAmount(stats?.buys, { abbreviate: true, decimals: 0 })}</span>/
                <span>{formatCurrency(stats?.bought, { abbreviate: true, decimals: 1 })}</span>
              </p>
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-foreground-tertiary">Sells</p>
            {isLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-destructive">
                <span> {formatAmount(stats?.sells, { abbreviate: true, decimals: 0 })}</span>/
                <span>{formatCurrency(stats?.sold, { abbreviate: true, decimals: 1 })}</span>
              </p>
            )}
          </div>
          <div className="col-span-2 text-end">
            <p className="text-foreground-tertiary">Net Vol</p>
            {isLoading ? <VolumeInsightsSkeleton /> : <Cell value={stats?.net_volume} />}
          </div>
        </div>
        <div className="bg-positive flex h-1 w-full justify-end rounded-full">
          <span
            className="bg-destructive flex h-full rounded-full"
            style={{
              width: `${((stats?.sold ?? 0) / ((stats?.bought ?? 0) + (stats?.sold ?? 0))) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default VolumeInsights
