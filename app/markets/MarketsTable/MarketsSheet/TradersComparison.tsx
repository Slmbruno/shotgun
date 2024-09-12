import React, { useMemo } from 'react'

import { useCurrencyFormat } from '../../../../hooks'
import { useAvgTraderStatsAggregatedQuery } from '../../../../hooks/queries'

import { Skeleton } from '../../../../components/ui'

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
  const { data, isLoading } = useAvgTraderStatsAggregatedQuery(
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
    leverage,
  }: {
    name: AvgTraderStatsKeys
    percentage?: boolean
    leverage?: boolean
    currency?: boolean
  }) => {
    const { formatCurrency } = useCurrencyFormat()

    if (!longStats || !shortStats) return null

    const long = Number(longStats[0][name])
    const short = Number(shortStats[0][name])

    const totalValue = long + short

    const longPercentage = (long * 100) / totalValue || 0
    const shortPercentage = (short * 100) / totalValue || 0

    if (isLoading)
      return (
        <div
          className={cn('flex w-full items-center', {
            'border-b border-border-background': name !== 'avg_max_drawdown',
          })}
        >
          <div className="flex w-full items-center">
            <div className="flex w-full justify-end">
              <div className="h-4 w-full">
                <Skeleton className="flex size-full" />
              </div>
            </div>

            <p className="h-5 w-24 shrink-0 px-2">
              <Skeleton className="flex size-full" />
            </p>
          </div>

          <p className="my-auto grid w-[125px] shrink-0 place-content-center border-x border-border-background py-3 capitalize text-text-secondary">
            {comparisonLabelMap[name]}
          </p>

          <div className="flex w-full items-center">
            <p className="h-5 w-24 shrink-0 px-2">
              <Skeleton className="flex size-full" />
            </p>

            <div className="h-4 w-full">
              <Skeleton className="flex size-full" />
            </div>
          </div>
        </div>
      )

    return (
      <div
        className={cn('flex w-full flex-1 items-center', {
          'border-b border-border-background': name !== 'avg_max_drawdown',
        })}
      >
        <div className="flex size-full items-center">
          <div className="flex w-full justify-end">
            <div
              style={{ width: `${longPercentage < 0 ? 0 : longPercentage}%` }}
              className={`h-4 ${long > short ? 'bg-[#324645]' : 'bg-background-surface3'}`}
            />
          </div>

          <p className={`w-24 shrink-0 px-2 ${long > short ? 'text-text' : 'text-text-muted'}`}>
            {percentage
              ? formatPercentage(long)
              : currency
                ? formatCurrency(long)
                : formatAmount(long, { abbreviate: true })}
            {leverage ? 'x' : ''}
          </p>
        </div>

        <p className="my-auto grid w-[125px] shrink-0 place-content-center border-x border-border-background py-3 capitalize text-text-secondary">
          {comparisonLabelMap[name]}
        </p>

        <div className="flex size-full items-center">
          <p className={`w-24 shrink-0 px-2 ${short > long ? 'text-text' : 'text-text-muted'}`}>
            {percentage
              ? formatPercentage(short)
              : currency
                ? formatCurrency(short)
                : formatAmount(short, { abbreviate: true })}
            {leverage ? 'x' : ''}
          </p>
          <div className="flex w-full">
            <div
              style={{ width: `${shortPercentage < 0 ? 0 : shortPercentage}%` }}
              className={`h-4 ${short > long ? 'bg-[#502E39]' : 'bg-background-surface3'}`}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* <p className="p-2 text-center text-text-muted">
        Compare All Time Stats of Current Traders with Open Orders
      </p>

      {longStats && shortStats && (
        <BullBearsChart
          data={[
            { value: longStats[0].avg_win_rate, label: 'Win Rate' },
            { value: longStats[0].avg_volume, label: 'Volume' },
            { value: longStats[0].avg_leverage, label: 'Lev.' },
            { value: longStats[0].avg_trade_count, label: 'Trades' },
            { value: longStats[0].avg_pnl, label: 'PnL' },
            { value: longStats[0].avg_roi, label: 'ROI' },
            { value: longStats[0].avg_profit_rate, label: 'Profit Rate' },
          ]}
          data2={[
            { value: shortStats[0].avg_win_rate, label: 'Win Rate' },
            { value: shortStats[0].avg_volume, label: 'Volume' },
            { value: shortStats[0].avg_leverage, label: 'Lev.' },
            { value: shortStats[0].avg_trade_count, label: 'Trades' },
            { value: shortStats[0].avg_pnl, label: 'PnL' },
            { value: shortStats[0].avg_roi, label: 'ROI' },
            { value: shortStats[0].avg_profit_rate, label: 'Profit Rate' },
          ]}
        />
      )} */}
      <p className="border-y border-border-background py-2 text-center text-text-muted">
        Long Traders vs Short Traders
      </p>

      <div className="flex flex-col">
        <Row name="avg_win_rate" percentage />
        <Row name="avg_volume" currency />
        <Row name="avg_leverage" leverage />
        <Row name="avg_trade_count" />
        <Row name="avg_pnl" />
        <Row name="avg_roi" percentage />
        <Row name="avg_profit_rate" percentage />
      </div>
    </div>
  )
}

export default TradersComparison
