'use client'

import React, { useMemo } from 'react'
import { Copy } from 'react-feather'
import Identicon from 'react-identicons'

import { useCurrencyFormat } from '../../../hooks'
import { useTradeTimeSeries } from '../../../hooks/queries'

import TradeTable from './TradeTable'
import { Image, Skeleton } from '../../../components/ui'
import Loading from '../../../components/Loading'
import TradeActionsTable from './TradeActionsTable'
import LineChart from '../../../components/LineChart'
import FavoritesButton from '../../traders/Favorites/FavoritesButton'
import { Dialog, DialogTitle, DialogHeader, DialogContent } from '../../../components/ui/Dialog'

import { Trade } from '../../../types'
import { cn, copyClipboard } from '../../../utils'
import { MARKETS } from '../../../constants/markets'
import { TimeSeriesMap } from '../../../utils/timeSeries'
import { formatAddress, formatPercentage } from '../../../utils/format'
import { Sheet, SheetContent } from '../../../components/ui/Sheet'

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
  const { id, wallet_address, protocol } = trade

  const { data, isLoading } = useTradeTimeSeries(id)

  const { formatCurrency } = useCurrencyFormat()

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

  const { unrealisedPnL, roi } = useMemo(() => {
    if (isLoading || timeSeriesData.length > 0)
      return {
        unrealisedPnL: null,
        roi: null,
      }

    const datapoints = timeSeriesData[0].data

    const lastPoint = datapoints[datapoints.length - 1]

    return { unrealisedPnL: lastPoint?.y || null, roi: lastPoint?.value || null } //TODO:
  }, [isLoading, timeSeriesData])

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent>
        <div className="flex size-full flex-col">
          <div className="flex items-center gap-3 px-6 py-4">
            <h1 className="text-lg">Trade Details</h1>
          </div>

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

            <div className="flex items-center gap-1 text-xs">
              <Image
                alt=""
                src={MARKETS[protocol].image}
                width={12}
                height={12}
                className="rounded-full"
              />
              <p className="text-text-secondary">{MARKETS[protocol].name}</p>
              <p className="leading-none text-text-muted">{[MARKETS[protocol].chainName]}</p>
            </div>
          </div>

          <div className="px-4 py-4">
            <p>Trade PnL</p>

            {isLoading ? (
              <Skeleton className="flex h-9 w-40" />
            ) : (
              <p className="text-3xl font-semibold">
                {formatCurrency(unrealisedPnL)}{' '}
                <span
                  className={cn(
                    'text-xl',
                    Number(roi) > 0 ? 'text-profit-light' : 'text-loss-light'
                  )}
                >
                  ({formatPercentage(roi)})
                </span>
              </p>
            )}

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

          <TradeTable tradeId={id} unrealisedPnL={unrealisedPnL} />

          <TradeActionsTable tradeId={id} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default TradeDetailsSheet
