import React, { useMemo } from "react"
import { Crown } from "lucide-react"

import { useCurrencyFormatter } from "../../../../hooks"

import { AvgTraderStats } from "../../../../types"
import { cn } from "../../../../utils"
import { formatAmount, formatPercentage } from "../../../../utils/format"

export type AvgTraderStatsKeys = keyof AvgTraderStats

const comparisonLabelMap: { [key in AvgTraderStatsKeys]?: string } = {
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
    const { formatCurrency } = useCurrencyFormatter()

    if (!longStats || !shortStats || longStats.length === 0 || shortStats.length === 0) return null

    const long = longVol ?? Number(longStats[0][name])
    const short = shortVol ?? Number(shortStats[0][name])

    return (
      <div className={cn(className, "flex w-full flex-1 items-center")}>
        <div className="flex size-full items-center text-right">
          {long > short && (
            <span className="pl-4">
              <Crown size={12} className="shrink-0 stroke-yellow-400" />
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

        <p className="my-auto grid w-[125px] shrink-0 place-content-center py-3 capitalize text-text-secondary">
          {title ?? comparisonLabelMap[name]}
        </p>

        <div className="flex size-full items-center justify-between">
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
              <Crown size={12} className="shrink-0 stroke-yellow-400" />
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="custom-scrollbar flex h-full flex-col overflow-auto">
      {header && (
        <div className="ixtems-center flex w-full border-y border-border-background font-semibold">
          <div className="flex w-full items-center justify-end p-2 text-[#51B877]">BULLS</div>
          <div className="my-auto grid w-[125px] shrink-0 py-3" />
          <div className="flex w-full items-center p-2 text-[#E15252]">BEARS</div>
        </div>
      )}

      <div className="flex flex-col">
        <ComparisonRow
          currency
          name="avg_duration" // just as placeholder
          title="Total Size"
          longVol={longVolume}
          shortVol={shortVolume}
        />
        <ComparisonRow name="avg_win_rate" percentage className="bg-[#171821]" />
        <ComparisonRow name="avg_volume" currency />
        <ComparisonRow name="avg_leverage" leverage className="bg-[#171821]" />
        <ComparisonRow name="avg_trade_count" />
        <ComparisonRow name="avg_pnl" className="bg-[#171821]" />
        <ComparisonRow name="avg_roi" percentage />
        <ComparisonRow name="avg_profit_rate" percentage className="bg-[#171821]" />
      </div>
    </div>
  )
}

export default TradersComparison
