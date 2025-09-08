import { useMemo } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { PoolStatsTimeframe } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import useSpotTradingStore from "../useSpotTradingStore"

const TIMEFRAMES: PoolStatsTimeframe[] = ["5m", "1h", "6h", "24h"] as const

const VolumeInsightsSkeleton = () => <Skeleton className="flex h-5 w-full" />

const VolumeInsights = () => {
  const { formatCurrency } = useCurrencyFormatter()

  const {
    poolVolumeStats: volumeInsights,
    isTokenStatsLoading,
    actions: { setVolumeInsightsTimeframe },
  } = useSpotTradingStore()

  const handleTimeframeChange = (newTimeframe: PoolStatsTimeframe) => {
    setVolumeInsightsTimeframe(newTimeframe)
  }

  const priceChange = (timeFrame: PoolStatsTimeframe) => {
    return volumeInsights.statsByTimeframe?.[timeFrame].pc ?? 0
  }

  const { canRenderData, buys, sells, volumeBought, volumeSold, totalVolume, netVolume } =
    useMemo(() => {
      const currentStats = volumeInsights.statsByTimeframe?.[volumeInsights.timeframe]
      const volumeBought = currentStats?.vb ?? 0
      const volumeSold = currentStats?.vs ?? 0
      const totalVolume = volumeBought + volumeSold
      const netVolume = volumeBought - volumeSold

      return {
        canRenderData: !isTokenStatsLoading && volumeInsights.statsByTimeframe,
        buys: currentStats?.tb ?? 0,
        sells: currentStats?.ts ?? 0,
        volumeBought,
        volumeSold,
        totalVolume,
        netVolume,
      }
    }, [volumeInsights.statsByTimeframe, volumeInsights.timeframe, isTokenStatsLoading])

  return (
    <div className="flex flex-col gap-4 px-3 py-4">
      <div className="grid grid-cols-4 gap-2">
        {TIMEFRAMES.map((tf) => (
          <button
            key={tf}
            className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
              "border-foreground/60": volumeInsights.timeframe === tf,
            })}
            onClick={() => handleTimeframeChange(tf)}
          >
            <p className="text-xs">{tf}</p>
            {!volumeInsights.statsByTimeframe ? (
              <VolumeInsightsSkeleton />
            ) : (
              <Cell value={priceChange(tf)} percentage decimals={1} className="font-medium" />
            )}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-10 gap-1">
          <div className="col-span-2">
            <p className="text-foreground-tertiary">Vol</p>
            {!canRenderData ? (
              <VolumeInsightsSkeleton />
            ) : (
              <Cell value={totalVolume} colorCoded={false} decimals={1} />
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-foreground-tertiary">Buys</p>
            {!canRenderData ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-positive">
                <span>{formatAmount(buys, { abbreviate: true, decimals: 0 })}</span>/
                <span>{formatCurrency(volumeBought, { abbreviate: true, decimals: 1 })}</span>
              </p>
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-foreground-tertiary">Sells</p>
            {!canRenderData ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-destructive">
                <span> {formatAmount(sells, { abbreviate: true, decimals: 0 })}</span>/
                <span>{formatCurrency(volumeSold, { abbreviate: true, decimals: 1 })}</span>
              </p>
            )}
          </div>
          <div className="col-span-2 text-end">
            <p className="text-foreground-tertiary">Net Vol</p>
            {!canRenderData ? <VolumeInsightsSkeleton /> : <Cell value={netVolume} />}
          </div>
        </div>
        <div className="bg-positive flex h-1 w-full justify-end rounded-full">
          <span
            className="bg-destructive flex h-full rounded-full"
            style={{
              width: `${(volumeSold / (volumeBought + volumeSold)) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default VolumeInsights
