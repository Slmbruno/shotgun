'use client'

import React from 'react'

import { useCurrencyFormat } from '../../../hooks'

import { cn } from '../../../utils'
import { OIEntry } from '../useOIQuery'
import { MarketKeys } from '../../../constants/markets'
import { formatPercentage } from '../../../utils/format'

const OICell = ({ data, market }: { data: OIEntry; market: MarketKeys }) => {
  const { formatCurrency } = useCurrencyFormat()

  const openInterest = data.stats[market]

  if (!openInterest)
    return (
      <div className={cn('w-full px-4 py-3 text-end')}>
        <p className="text-text-muted">--/--</p>
      </div>
    )

  const { change_24h, value } = openInterest

  return (
    <div
      className={cn('w-full px-4 py-3 text-end', {
        'bg-[#336D4A] bg-opacity-25': change_24h > 0,
        'bg-[#58DB88] bg-opacity-30': change_24h > 10,
        'bg-[#56FC93] bg-opacity-35': change_24h > 20,
        'bg-[#7B2A2A] bg-opacity-25': change_24h < 0,
        'bg-[#AB3434] bg-opacity-30': change_24h < -10,
        'bg-[#F44747] bg-opacity-35': change_24h < -20,
      })}
    >
      <p className="">{formatCurrency(value, { shortenLongNumbers: true })}</p>
      <p
        className={cn('text-xs font-semibold', {
          'text-[#80C69A]': change_24h > 0,
          'text-[#E57070]': change_24h < 0,
          'text-text-muted': change_24h === 0,
        })}
      >
        {formatPercentage(change_24h)}
      </p>
    </div>
  )
}

export default OICell
