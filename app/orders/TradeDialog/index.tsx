'use client'

import React, { useMemo, useState } from 'react'
import Identicon from 'react-identicons'
import { Copy } from 'react-feather'

import { useCurrencyFormat } from '../../../hooks'
import { useTradeTimeSeries } from '../../../hooks/queries'

import TradeTable from './TradeTable'
import { Image } from '../../../components/ui'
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
}

const TradeDialog = ({ trade, isOpen }: Props) => {
  const [open, setOpen] = useState(isOpen)

  const { id, wallet_address, protocol } = trade

  const { data, isLoading } = useTradeTimeSeries(id)

  const { formatCurrency } = useCurrencyFormat()

  const timeSeriesData = useMemo(() => {
    if (!data || isLoading) return []

    return mapSeriesData(Object.entries(data.timeseries))
  }, [data, isLoading])

  const { totalValue, roi } = useMemo(() => {
    if (isLoading) return { totalValue: null, roi: null }

    const datapoints = timeSeriesData[0].data

    const lastPoint = datapoints[datapoints.length - 1]
    console.log(datapoints)
    console.log(datapoints.length)
    console.log('lastPoint', lastPoint)

    return { totalValue: lastPoint?.y || null, roi: lastPoint?.value || null } //TODO:
  }, [isLoading, timeSeriesData])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="!max-w-[1000px]">
        <DialogHeader>
          <DialogTitle>Trade Details</DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-between px-4 py-3">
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

        <div className="flex h-[700px] flex-col gap-4">
          <TradeTable tradeId={id} />

          <div className="px-4 py-2">
            <p>Trade PnL</p>
            <p className="text-3xl font-semibold">
              {formatCurrency(totalValue, { allowNegatives: true })}{' '}
              <span
                className={cn('text-xl', Number(roi) > 0 ? 'text-profit-light' : 'text-loss-light')}
              >
                ({formatPercentage(roi)})
              </span>
            </p>

            <div className="grid h-60">
              {isLoading ? (
                <div className="grid place-content-center">
                  <Loading />
                </div>
              ) : (
                <LineChart data={timeSeriesData} />
              )}
            </div>
          </div>

          <TradeActionsTable tradeId={id} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default TradeDialog
