'use client'

import React from 'react'
import { Row } from '@tanstack/react-table'

import { useCurrencyFormat } from '../../../../hooks'

import { cn } from '../../../../utils'
import { Trade } from '../../../../types'
import LiquidationBar from '../../../../components/LiquidationBar'

interface Props {
  row: Row<Trade>
}

const SizeCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  return (
    <div className="flex w-full flex-col items-start gap-0.5">
      <div className="flex items-center gap-x-1 divide-x divide-border">
        <p>{formatCurrency(row.original.size, { shortenLongNumbers: true })}</p>
        <p className="pl-1">{row.original.leverage.toFixed(1)}x</p>

        <div className={cn('h-px w-full bg-background-surface2', row.original.liquidation_price)} />
      </div>
      <LiquidationBar row={row} />
    </div>
  )
}

export default SizeCell
