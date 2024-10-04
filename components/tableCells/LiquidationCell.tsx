'use client'

import React from 'react'
import { Skull } from 'lucide-react'
import { Row } from '@tanstack/react-table'

import { useCurrencyFormatter } from '../../hooks'

import LiquidationBar from '../LiquidationBar'

import { Trade, TradeStatus } from '../../types'

interface Props {
  row: Row<Trade>
}

const LiquidationCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const isLiquidated = row.original.status === TradeStatus.LIQUIDATED

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-end gap-1">
        {isLiquidated && <Skull size={12} className="stroke-[#E57070]" />}
        <p>{formatCurrency(row.original.liquidation_price)}</p>
      </div>

      <LiquidationBar data={row.original} />
    </div>
  )
}

export default LiquidationCell
