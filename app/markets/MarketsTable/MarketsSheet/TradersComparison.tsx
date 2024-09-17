import React, { useMemo } from 'react'
import { Crown } from 'lucide-react'

import { useCurrencyFormat } from '../../../../hooks'
import { useAvgTraderStatsAggregatedQuery } from '../../../../hooks/queries'

import { cn } from '../../../../utils'
import { ProtocolKeys } from '../../../../constants/protocols'
import { AggregationType, AvgTraderStats } from '../../../../types'
import { formatAmount, formatPercentage } from '../../../../utils/format'

export type AvgTraderStatsKeys = keyof AvgTraderStats

const comparisonLabelMap: { [key in AvgTraderStatsKeys]?: string } = {
  avg_win_rate: 'Win Rate',
  avg_volume: 'Volume',
  avg_leverage: 'Leverage',
  avg_trade_count: 'Trades',
  avg_losses: 'Losses',
  avg_pnl: 'PnL',
  avg_roi: 'ROI',
  avg_profit_rate: 'Profit Rate',
  avg_max_drawdown: 'MDD',
}

interface Props {
  selectedTokens: string[]
  selectedProtocols: ProtocolKeys[]
  aggregationType: AggregationType
}

const TradersComparison = ({ aggregationType, selectedProtocols, selectedTokens }: Props) => {
  const { data } = useAvgTraderStatsAggregatedQuery(
    selectedTokens,
    selectedProtocols,
    aggregationType
  )

  const { longStats, shortStats } = useMemo(() => {
    const longStats: AvgTraderStats[] = []
    const shortStats: AvgTraderStats[] = []

    if (!data) return { longStats: null, shortStats: null }

    data.forEach((stat) => (stat.is_long ? longStats.push(stat) : shortStats.push(stat)))

    return { longStats, shortStats }
  }, [data])

  const Row = ({
    name,
    percentage,
    currency,
    className,
    leverage,
  }: {
    name: AvgTraderStatsKeys
    percentage?: boolean
    leverage?: boolean
    currency?: boolean
    className?: string
  }) => {
    const { formatCurrency } = useCurrencyFormat()

    if (!longStats || !shortStats) return null

    const long = Number(longStats[0][name])
    const short = Number(shortStats[0][name])

    return (
      <div className={cn(className, 'flex w-full flex-1 items-center')}>
        <div className="flex size-full items-center text-right">
          {long > short && (
            <div className="px-4">
              <Crown size={12} className="shrink-0 stroke-yellow-400" />
            </div>
          )}

          <p className="w-full px-2">
            {percentage
              ? formatPercentage(long)
              : currency
                ? formatCurrency(long)
                : formatAmount(long, { abbreviate: true })}
            {leverage ? 'x' : ''}
          </p>
        </div>

        <p className="my-auto grid w-[125px] shrink-0 place-content-center py-3 capitalize text-text-secondary">
          {comparisonLabelMap[name]}
        </p>

        <div className="flex size-full items-center justify-between">
          <p className="w-full px-2">
            {percentage
              ? formatPercentage(short)
              : currency
                ? formatCurrency(short)
                : formatAmount(short, { abbreviate: true })}
            {leverage ? 'x' : ''}
          </p>
          {short > long && (
            <div className="px-4">
              <Crown size={12} className="shrink-0 stroke-yellow-400" />
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <p className="border-y border-border-background py-[10px] text-center text-text-secondary">
        Compare All Time Stats of Current Traders with Open Orders
      </p>

      <div className="flex w-full items-center font-semibold">
        <div className="flex w-full items-center justify-end p-2 text-[#51B877]">BULLS</div>
        <div className="my-auto grid w-[125px] shrink-0 py-3" />
        <div className="flex w-full items-center p-2 text-[#E15252]">BEARS</div>
      </div>

      <div className="flex flex-col">
        <Row name="avg_win_rate" percentage className="bg-[#22232F]" />
        <Row name="avg_volume" currency />
        <Row name="avg_leverage" leverage className="bg-[#22232F]" />
        <Row name="avg_trade_count" />
        <Row name="avg_pnl" className="bg-[#22232F]" />
        <Row name="avg_roi" percentage />
        <Row name="avg_profit_rate" percentage className="bg-[#22232F]" />
      </div>
    </div>
  )
}

export default TradersComparison
