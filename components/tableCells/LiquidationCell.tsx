'use client'

import React from 'react'
import { Skull } from 'lucide-react'
import { Row } from '@tanstack/react-table'

import { useCurrencyFormat } from '../../hooks'

import LiquidationBar from '../LiquidationBar'

import { Trade, TradeStatus } from '../../types'
import { cn } from '../../utils'

interface Props {
  row: Row<Trade>
}

const LiquidationCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  const isLiquidated = row.original.status === TradeStatus.LIQUIDATED

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {isLiquidated && <Skull size={12} className="stroke-[#E57070]" />}
          <p>{formatCurrency(row.original.liquidation_price)}</p>
        </div>
        {/* <p className="text-text-secondary">
          Market≈{formatCurrency(row.original.index_token.price)}
        </p> */}
      </div>
      {isLiquidated ? (
        <div className="flex h-0.5 w-full gap-0.5 rounded-full bg-[#21263D] lg:h-1">
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
        </div>
      ) : (
        <LiquidationBar data={row.original} />
      )}
    </div>
  )
}

export default LiquidationCell
