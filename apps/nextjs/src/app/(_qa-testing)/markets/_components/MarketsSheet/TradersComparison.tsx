import React, { useMemo } from "react"
import { Crown } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { AvgTraderStats, AvgTraderStatsKeys } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

const comparisonLabelMap: Partial<Record<AvgTraderStatsKeys, string>> = {
  avg_win_rate: "Win Rate",
  avg_volume: "Volume",
  avg_leverage: "Leverage",
  avg_trade_count: "Trades",
  avg_losses: "Losses",
  avg_pnl: "PnL",
  avg_roi: "ROI",
  avg_profit_rate: "Profit Rate",
  avg_max_drawdown: "MDD",
}

interface Props {
  data: AvgTraderStats[] | undefined
  longVolume?: number
  shortVolume?: number
  header?: boolean
}

const TradersComparison = ({ data, header = true, longVolume, shortVolume }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { longStats, shortStats } = useMemo(() => {
    const longStats: AvgTraderStats[] = []
    const shortStats: AvgTraderStats[] = []

    if (!data) return { longStats: null, shortStats: null }

    data.forEach((stat) => (stat.is_long ? longStats.push(stat) : shortStats.push(stat)))

    return { longStats, shortStats }
  }, [data])

  const ComparisonRow = ({
    name,
    percentage,
    currency,
    className,
    leverage,
    longVol,
    shortVol,
    title,
  }: {
    name: AvgTraderStatsKeys
    percentage?: boolean
    leverage?: boolean
    currency?: boolean
    className?: string
    title?: string
    longVol?: number
    shortVol?: number
  }) => {
    if (!longStats || longStats.length === 0 || shortStats.length === 0) return null

    const long = longVol ?? Number(longStats[0]?.[name])
    const short = shortVol ?? Number(shortStats[0]?.[name])

    return (
      <div
        className={cn(
          className,
          "flex w-full items-center",
          long > short
            ? "bg-[linear-gradient(90deg,rgba(255,255,255,0.02)_0%,rgba(25,24,46,0)_100%)]"
            : "bg-[linear-gradient(90deg,rgba(25,24,46,0)_0%,rgba(255,255,255,0.02)_100%)]"
        )}
      >
        <div className="flex size-full items-center text-right font-medium">
          {long > short && (
            <span className="pl-4">
              <Crown size={12} className="stroke-primary fill-primary/10 shrink-0" />
            </span>
          )}

          <p className="w-full px-2">
            {percentage
              ? formatPercentage(long)
              : currency
                ? formatCurrency(long, { abbreviate: true })
                : formatAmount(long, { abbreviate: true })}
            {leverage ? "x" : ""}
          </p>
        </div>

        <p className="text-muted-foreground my-auto grid w-[125px] shrink-0 place-content-center py-3 capitalize">
          {title ?? comparisonLabelMap[name]}
        </p>

        <div className="flex size-full items-center font-medium">
          <p className="w-full px-2">
            {percentage
              ? formatPercentage(short)
              : currency
                ? formatCurrency(short, { abbreviate: true })
                : formatAmount(short, { abbreviate: true })}
            {leverage ? "x" : ""}
          </p>

          {short > long && (
            <span className="pr-4">
              <Crown size={12} className="stroke-primary fill-primary/10 shrink-0" />
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      {header && (
        <div className="border-border-background flex w-full items-center border-y font-semibold">
          <div className="text-positive-foreground flex w-full items-center justify-end p-2">
            BULLS
          </div>
          <div className="my-auto grid w-[125px] shrink-0 py-3" />
          <div className="text-destructive-foreground flex w-full items-center p-2">BEARS</div>
        </div>
      )}

      <ComparisonRow
        currency
        name="avg_duration" // just as placeholder
        title="Total Size"
        longVol={longVolume}
        shortVol={shortVolume}
      />
      <ComparisonRow name="avg_win_rate" percentage />
      <ComparisonRow name="avg_volume" currency />
      <ComparisonRow name="avg_leverage" leverage />
      <ComparisonRow name="avg_trade_count" />
      <ComparisonRow name="avg_pnl" />
      <ComparisonRow name="avg_roi" percentage />
      <ComparisonRow name="avg_profit_rate" percentage />
    </>
  )
}

export default TradersComparison
