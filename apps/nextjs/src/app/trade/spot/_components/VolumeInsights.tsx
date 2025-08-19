import { useCurrencyFormatter } from "@shotgun/hooks"

import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import useSpotTradingStore from "../useSpotTradingStore"

const VolumeInsightsSkeleton = () => <Skeleton className="flex h-5 w-full" />

const VolumeInsights = () => {
  const { formatCurrency } = useCurrencyFormatter()

  const volumeInsights = useSpotTradingStore((s) => s.volumeInsights)
  const isTokenStatsLoading = useSpotTradingStore((s) => s.isTokenStatsLoading)
  const { setVolumeInsightsTimeframe } = useSpotTradingStore((s) => s.actions)

  const handleTimeframeChange = async (newTimeframe: TrendingTokenTimeframe) => {
    await setVolumeInsightsTimeframe(newTimeframe)
  }

  return (
    <div className="flex flex-col gap-4 px-3 py-4">
      <div className="grid grid-cols-4 gap-2">
        <button
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": volumeInsights.timeframe === "5m",
          })}
          onClick={() => handleTimeframeChange("5m")}
        >
          <p className="text-xs">5m</p>

          {!volumeInsights.stats24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={volumeInsights.stats24h.price_change?.["5m"]}
              percentage
              decimals={1}
              className="font-medium"
            />
          )}
        </button>

        <button
          onClick={() => handleTimeframeChange("1h")}
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": volumeInsights.timeframe === "1h",
          })}
        >
          <p className="text-xs">1h</p>
          {!volumeInsights.stats24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={volumeInsights.stats24h.price_change?.["1h"]}
              percentage
              decimals={1}
              className="font-medium"
            />
          )}
        </button>

        <button
          onClick={() => handleTimeframeChange("6h")}
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": volumeInsights.timeframe === "6h",
          })}
        >
          <p className="text-xs">6h</p>
          {!volumeInsights.stats24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={volumeInsights.stats24h.price_change?.["6h"]}
              percentage
              decimals={1}
              className="font-medium"
            />
          )}
        </button>

        <button
          onClick={() => handleTimeframeChange("24h")}
          className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": volumeInsights.timeframe === "24h",
          })}
        >
          <p className="text-xs">24h</p>
          {!volumeInsights.stats24h ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={volumeInsights.stats24h.price_change?.["24h"]}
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
            {isTokenStatsLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <Cell
                value={volumeInsights.statsByTimeframe?.volume}
                colorCoded={false}
                decimals={1}
              />
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-foreground-tertiary">Buys</p>
            {isTokenStatsLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-positive">
                <span>
                  {formatAmount(volumeInsights.statsByTimeframe?.buys, {
                    abbreviate: true,
                    decimals: 0,
                  })}
                </span>
                /
                <span>
                  {formatCurrency(volumeInsights.statsByTimeframe?.bought, {
                    abbreviate: true,
                    decimals: 1,
                  })}
                </span>
              </p>
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-foreground-tertiary">Sells</p>
            {isTokenStatsLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-destructive">
                <span>
                  {" "}
                  {formatAmount(volumeInsights.statsByTimeframe?.sells, {
                    abbreviate: true,
                    decimals: 0,
                  })}
                </span>
                /
                <span>
                  {formatCurrency(volumeInsights.statsByTimeframe?.sold, {
                    abbreviate: true,
                    decimals: 1,
                  })}
                </span>
              </p>
            )}
          </div>
          <div className="col-span-2 text-end">
            <p className="text-foreground-tertiary">Net Vol</p>
            {isTokenStatsLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <Cell value={volumeInsights.statsByTimeframe?.net_volume} />
            )}
          </div>
        </div>
        <div className="bg-positive flex h-1 w-full justify-end rounded-full">
          <span
            className="bg-destructive flex h-full rounded-full"
            style={{
              width: `${((volumeInsights.statsByTimeframe?.sold ?? 0) / ((volumeInsights.statsByTimeframe?.bought ?? 0) + (volumeInsights.statsByTimeframe?.sold ?? 0))) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default VolumeInsights
