import React, { useMemo } from 'react'
import { toast } from 'sonner'
import Identicon from 'react-identicons'
import { Copy, Star } from 'react-feather'

import { useCurrencyFormat } from '../../../hooks'
import { useTradeTimeSeries } from '../../../hooks/queries'

import TradeTable from './TradeTable'
import { Image } from '../../../components/ui'
import Loading from '../../../components/Loading'
import TradeActionsTable from './TradeActionsTable'
import LineChart from '../../../components/LineChart'
import { Dialog, DialogTitle, DialogHeader, DialogContent } from '../../../components/ui/Dialog'

import { Trade } from '../../../types'
import CHAINS from '../../../constants/chains'
import { copyClipboard } from '../../../utils'
import { MARKETS } from '../../../constants/markets'
import { TimeSeriesMap } from '../../../utils/timeSeries'
import { TimeSeriesMode } from '../../../types/timeSeries'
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
  open: boolean
  onClose: () => void
}

const TradeDialog = ({ open, onClose, trade }: Props) => {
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

    const lastPoint = datapoints[datapoints.length]

    return { totalValue: lastPoint?.y || null, roi: lastPoint?.value || null } //TODO:
  }, [isLoading, timeSeriesData])

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="!max-w-[1000px]">
        <DialogHeader className="border-b border-border-background">
          <DialogTitle>Trade Details</DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
              <Identicon string={wallet_address} size={24} />
            </div>

            <button
              onClick={() => {
                toast('Copied to your clipboard!')
                copyClipboard(wallet_address)
              }}
              className="group flex items-center gap-2 text-base hover:underline"
            >
              <p>{formatAddress(wallet_address, true)}</p>
              <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={16} />
            </button>

            <button className="p-2">
              <Star className="stroke-primary" size={16} />
            </button>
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
            <p className="leading-none text-text-muted">{CHAINS[MARKETS[protocol].chain]?.name}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <TradeTable tradeId={id} />

          <div className="px-4 py-2">
            <p>Trade PnL</p>
            <p className="text-3xl font-semibold">
              {formatCurrency(totalValue, { allowNegatives: true })}{' '}
              <span className="text-xl">({formatPercentage(roi)})</span>
            </p>

            <div className="grid h-60">
              {isLoading ? (
                <Loading />
              ) : (
                <LineChart data={timeSeriesData} mode={TimeSeriesMode.MONTH} />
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
