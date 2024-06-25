'use client'

import React from 'react'

import { useCurrencyFormat } from '../hooks'
import { cn } from '../utils'

interface Props {
  price: number
  liquidationPrice: number
}

const LiquidationCell = ({ price, liquidationPrice }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  const healthRatio = (1 - price / liquidationPrice) * 100

  return (
    <div className="flex w-full flex-col items-end gap-2">
      <p>{formatCurrency(liquidationPrice)}</p>
      <div className="h-1 w-full rounded-full bg-[#21263D]">
        <div
          style={{ width: `${healthRatio > 0 ? healthRatio : 0}%` }}
          className={cn('h-full', healthRatio < 25 ? 'bg-[#E57070]' : 'bg-[#80C69A]')}
        />
      </div>
    </div>
  )
}

export default LiquidationCell
