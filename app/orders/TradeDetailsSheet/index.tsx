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
import TradeSecondaryTable from './TradeSecondaryTable'
import { Image, Skeleton } from '../../../components/ui'
import FavoritesButton from '../../traders/Favorites/FavoritesButton'

import { Trade, TradeStatus } from '../../../types'
import { cn, copyClipboard } from '../../../utils'
import { PROTOCOLS } from '../../../constants/protocols'
import { TimeSeriesMap } from '../../../utils/timeSeries'
import { formatAddress, formatPercentage } from '../../../utils/format'
import { Sheet, SheetContent, SheetTitle } from '../../../components/ui/Sheet'
import TradeChart from './TradeChart'

const mapSeriesData = (
  //TODO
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
                  className="size-3 shrink-0 rounded-full border border-border"
                />
                <p className="text-text-secondary">{PROTOCOLS[protocol].name}</p>
                <p className="leading-none text-text-muted">{[PROTOCOLS[protocol].chainName]}</p>
              </div>
            </div>

            <TradeChart
              isLoading={isLoading}
              data={timeSeriesData}
              tradeStatus={trade.status}
              eventsData={timeSeriesEvents}
            />

            <div>
              <TradeTable tradeId={id} />
            </div>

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

          <TradeChart
            data={timeSeriesData}
            isLoading={isLoading}
            tradeStatus={trade.status}
            eventsData={timeSeriesEvents}
          />

          <TradeChart
            isLoading={isLoading}
            data={timeSeriesData}
            tradeStatus={trade.status}
            eventsData={timeSeriesEvents}
          />

          <TradeActionsTable tradeId={id} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default TradeDetailsSheet
