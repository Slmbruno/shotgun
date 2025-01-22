import { useMemo } from "react"
import { ScrollView, View } from "react-native"
import { Crown } from "lucide-react-native"

import useCurrencyFormatter from "~/hooks/useCurrencyFormatter"

import { Text } from "~/components/ui/text"

import type { AvgTraderStats, AvgTraderStatsKeys } from "@shotgun/types"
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
    leverage,
    longVol,
    shortVol,
    title,
  }: {
    name: AvgTraderStatsKeys
    percentage?: boolean
    leverage?: boolean
    currency?: boolean
    title?: string
    longVol?: number
    shortVol?: number
  }) => {
    const { formatCurrency } = useCurrencyFormatter()

    if (!longStats || longStats.length === 0 || shortStats.length === 0) return null

    //TODO
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const long = longVol ?? Number(longStats[0]?.[name])
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const short = shortVol ?? Number(shortStats[0]?.[name])

    return (
      <View
        className={cn(
          "flex-row items-center justify-between gap-3 from-[#E4B765]/[0.04] to-white/0 to-[30%]",
          long > short ? "bg-gradient-to-r" : "bg-gradient-to-l"
        )}
      >
        <Text className="flex-1 flex-row items-center gap-1 text-right">
          {long > short && (
            <View className="pl-4">
              <Crown size={12} color="yellow" />
            </View>
          )}

          {percentage
            ? formatPercentage(long)
            : currency
              ? formatCurrency(long, { abbreviate: true })
              : formatAmount(long, { abbreviate: true })}
          {leverage ? "x" : ""}
        </Text>

        <Text className="w-[125px] py-3 text-center capitalize text-text-secondary">
          {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            title ?? comparisonLabelMap[name]
          }
        </Text>

        <Text className="flex-1 items-center">
          <Text className="w-full px-2">
            {percentage
              ? formatPercentage(short)
              : currency
                ? formatCurrency(short, { abbreviate: true })
                : formatAmount(short, { abbreviate: true })}
            {leverage ? "x" : ""}
          </Text>

          {short > long && (
            <View className="pl-4">
              <Crown size={12} color="yellow" />
            </View>
          )}
        </Text>
      </View>
    )
  }

  return (
    <ScrollView>
      {header && (
        <View className="w-full flex-row items-center border-y border-border-background font-semibold">
          <Text className="w-full flex-row items-center justify-end p-2 text-[#51B877]">BULLS</Text>
          <View className="my-auto grid w-[125px] shrink-0 py-3" />
          <Text className="w-full flex-row items-center p-2 text-[#E15252]">BEARS</Text>
        </View>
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
    </ScrollView>
  )
}

export default TradersComparison
