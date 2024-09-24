'use client'

import React, { useMemo } from 'react'
import { Copy } from 'lucide-react'
import Identicon from 'react-identicons'

import { useCurrencyFormat, useIsDesktop } from '../../../hooks'
import { useTradeTimeSeries } from '../../../hooks/queries'

import TradeTable from './TradeTable'
import Loading from '../../../components/Loading'
import TradeActionsTable from './TradeActionsTable'
import LineChart from '../../../components/LineChart'
import { Image, Skeleton } from '../../../components/ui'
import FavoritesButton from '../../traders/Favorites/FavoritesButton'

import { Trade, TradeStatus } from '../../../types'
import { cn, copyClipboard } from '../../../utils'
import { PROTOCOLS } from '../../../constants/protocols'
import { TimeSeriesMap } from '../../../utils/timeSeries'
import { Sheet, SheetContent, SheetTitle } from '../../../components/ui/Sheet'
import { formatAddress, formatPercentage } from '../../../utils/format'
import TradeSecondaryTable from './TradeSecondaryTable'

const mapSeriesData = (
  data: [string, { pnl: number | null; roi: number | null }][]
): TimeSeriesMap => {
  const timeSeriesData = data.map((entry) => ({
    x: new Date(Number(entry[0]) * 1000).getTime(),
    y: entry[1].pnl,
    value: entry[1].roi,
  }))

  return [{ data: timeSeriesData }]
}

interface Props {
  trade: Trade
  isOpen: boolean
  onClose: () => void
}

const TradeDetailsSheet = ({ trade, isOpen, onClose }: Props) => {
  const { id, wallet_address, protocol, unrealised_pnl } = trade

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormat()

  const { data, isLoading } = useTradeTimeSeries(id)

  const { timeSeriesData, timeSeriesEvents } = useMemo(() => {
    if (!data || isLoading)
      return {
        timeSeriesData: [],
        timeSeriesEvents: [],
      }

    return {
      timeSeriesData: mapSeriesData(Object.entries(data.timeseries)),
      timeSeriesEvents: Object.entries(data.events).map(([timestamp, entry]) => ({
        x: timestamp,
        y: data.timeseries[timestamp].pnl,
        stats: entry,
      })),
    }
  }, [data, isLoading])

  const { roi } = useMemo(() => {
    if (isLoading || timeSeriesData.length === 0)
      return {
        roi: null,
      }

    const datapoints = timeSeriesData[0].data
    const lastPoint = datapoints[datapoints.length - 1]

    return {
      roi: lastPoint?.value || null,
    } // TODO
  }, [isLoading, timeSeriesData])

  if (isDesktop)
    return (
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent>
          <SheetTitle>Trade Details</SheetTitle>

          <div className="flex size-full flex-col">
            <div className="flex items-center justify-between border-y border-border-background px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
                  <Identicon string={wallet_address} size={24} />
                </div>

                <button
                  onClick={() => copyClipboard(wallet_address)}
                  className="group flex items-center gap-2 text-base hover:underline"
                >
                  <p>{formatAddress(wallet_address)}</p>
                  <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={16} />
                </button>

                <FavoritesButton traderAddress={wallet_address} size={16} />
              </div>

              <div className="flex items-center gap-1">
                <Image
                  alt=""
                  src={PROTOCOLS[protocol].image}
                  width={12}
                  height={12}
                  className="rounded-full"
                />
                <p className="text-text-secondary">{PROTOCOLS[protocol].name}</p>
                <p className="leading-none text-text-muted">{[PROTOCOLS[protocol].chainName]}</p>
              </div>
            </div>

            <div className="px-4 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p>Trade PnL</p>
                  {isLoading ? (
                    <Skeleton className="flex h-9 w-40" />
                  ) : (
                    <p className="text-3xl font-semibold">
                      {formatCurrency(unrealised_pnl)}{' '}
                      <span
                        className={cn(
                          'text-xl',
                          Number(roi) > 0 ? 'text-profit-light' : 'text-destructive-light'
                        )}
                      >
                        ({formatPercentage(roi)})
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'size-3 shrink-0 rounded-full',
                      trade.status === TradeStatus.OPEN ? 'bg-[#80C69A]' : 'bg-red-800'
                    )}
                  />
                  <p
                    className={cn(
                      'text-base',
                      trade.status === TradeStatus.OPEN ? 'text-[#80C69A]' : 'bg-red-800'
                    )}
                  >
                    {trade.status}
                  </p>
                </div>
              </div>

              <div className="grid h-60">
                {isLoading ? (
                  <div className="grid place-content-center">
                    <Loading />
                  </div>
                ) : (
                  <LineChart data={timeSeriesData} eventsData={timeSeriesEvents} />
                )}
              </div>
            </div>

            <TradeTable tradeId={id} />

            <TradeActionsTable tradeId={id} />
          </div>
        </SheetContent>
      </Sheet>
    )

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[75%]">
        <SheetTitle>Trade Details</SheetTitle>

        <div className="flex size-full flex-col">
          <div>
            <TradeTable tradeId={id} />
          </div>
          <div>
            <TradeSecondaryTable tradeId={id} />
          </div>

          <div className="border-t border-border-background px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs lg:text-sm">
                  Trade {trade.status === TradeStatus.OPEN ? 'Unrealized' : ''} PnL
                </p>
                {isLoading ? (
                  <Skeleton className="flex h-9 w-40" />
                ) : (
                  <p className="text-lg lg:text-3xl">
                    {formatCurrency(unrealised_pnl)}{' '}
                    <span
                      className={cn(
                        'text-sm lg:text-xl',
                        Number(roi) > 0 ? 'text-profit-light' : 'text-destructive-light'
                      )}
                    >
                      ({formatPercentage(roi)})
                    </span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <div
                  className={cn(
                    'size-2 shrink-0 rounded-full',
                    trade.status === TradeStatus.OPEN ? 'bg-[#80C69A]' : 'bg-text-muted'
                  )}
                />
                <p
                  className={cn(
                    'text-xs',
                    trade.status === TradeStatus.OPEN
                      ? 'text-[#80C69A]'
                      : trade.status === TradeStatus.LIQUIDATED
                        ? 'text-red-400'
                        : 'text-text-muted'
                  )}
                >
                  {trade.status}
                </p>
              </div>
            </div>

            <div className="grid h-36">
              {isLoading ? (
                <div className="grid place-content-center">
                  <Loading />
                </div>
              ) : (
                <LineChart data={timeSeriesData} eventsData={timeSeriesEvents} />
              )}
            </div>
          </div>

          <TradeActionsTable tradeId={id} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default TradeDetailsSheet
