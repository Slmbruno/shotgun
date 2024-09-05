import React from 'react'

import { useCurrencyFormat } from '../../../../hooks'

import { MarketGlobalStats } from '../../../../types'
import { formatAmount, formatPercentage } from '../../../../utils/format'

type Props = {
  data: MarketGlobalStats
}

const BullsVSBearsCard = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  const longPercentage =
    (data.long_total_volume * 100) / (data.long_total_volume + data.short_total_volume)

  return (
    <div className="border-y border-border-secondary px-6 py-4">
      <div className="flex w-full items-center justify-between">
        <p className="whitespace-nowrap">
          BULLS <span className="text-text">{formatPercentage(longPercentage)}</span>
        </p>
        <p className="whitespace-nowrap">
          <span className="text-text">{formatPercentage(100 - longPercentage)}</span> BEARS
        </p>
      </div>

      <div className="mb-2 mt-1 flex h-2 w-full gap-1 rounded-3xl bg-[#C46363]">
        <div className="h-full rounded-3xl bg-[#539A67]" style={{ width: `${longPercentage}%` }} />
      </div>

      <div className="mb-1 flex w-full items-center justify-between">
        <p className="whitespace-nowrap">
          {formatCurrency(data.long_total_volume, { decimalPlaces: 0 })}{' '}
          <span className="text-text-muted">
            {' '}
            {formatAmount(data.long_total_count, { decimals: 0 })} Orders
          </span>
        </p>
        <p className="whitespace-nowrap">
          <span className="text-text-muted">
            {formatAmount(data.short_total_count, { decimals: 0 })} Orders{' '}
          </span>{' '}
          {formatCurrency(data.short_total_volume, { decimalPlaces: 0 })}
        </p>
      </div>
    </div>
  )
}

export default BullsVSBearsCard
