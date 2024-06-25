'use client'

import React from 'react'
import { Row } from '@tanstack/react-table'

import { useCurrencyFormat } from '../../../../hooks'

import { cn } from '../../../../utils'
import { Trade } from '../../../../types'

interface Props {
  row: Row<Trade>
}

const SizeCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormat()
  const healthRatio = (1 - row.original.index_token.price / row.original.liquidation_price) * 100

  return (
    <div className="flex w-full flex-col items-end gap-2">
      <div className="flex items-center gap-x-1 divide-x divide-border">
        <p>{formatCurrency(row.original.size, {})}</p>
        <p className="pl-1">{row.original.leverage.toFixed(1)}x</p>

        <div className={cn('h-px w-full bg-background-surface2', row.original.liquidation_price)} />
      </div>

      <div className="h-1 w-full rounded-full bg-[#21263D]">
        <div
          style={{ width: `${healthRatio > 0 ? healthRatio : 0}%` }}
          className={cn('h-full', healthRatio < 25 ? 'bg-[#E57070]' : 'bg-[#80C69A]')}
        />
      </div>
    </div>
  )
}

export default SizeCell
