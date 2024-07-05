'use client'

import React from 'react'

import { useCurrencyFormat } from '../../../hooks'

import { TableData } from './data'

import { cn } from '../../../utils'
import { MarketKeys } from '../../../constants/markets'
import { formatPercentage } from '../../../utils/format'

const OICell = ({ data, market }: { data: TableData; market: MarketKeys }) => {
  const { formatCurrency } = useCurrencyFormat()

  const { percentage, value } = data.stats[market]

  return (
    <div
      className={cn('w-full px-4 py-3', {
        'bg-[#336D4A] bg-opacity-25': percentage > 0,
        'bg-[#58DB88] bg-opacity-30': percentage > 10,
        'bg-[#56FC93] bg-opacity-35': percentage > 20,
        'bg-[#7B2A2A] bg-opacity-25': percentage < 0,
        'bg-[#AB3434] bg-opacity-30': percentage < -10,
        'bg-[#F44747] bg-opacity-35': percentage < -20,
      })}
    >
      <p className="">{formatCurrency(value, { shortenLongNumbers: true })}</p>
      <p
        className={cn(
          'text-xs font-semibold',
          percentage > 0 ? 'text-[#80C69A]' : 'text-[#E57070]'
        )}
      >
        {formatPercentage(percentage)}
      </p>
    </div>
  )
}

export default OICell
