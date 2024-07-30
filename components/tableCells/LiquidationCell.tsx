'use client'

import React from 'react'
import { Row } from '@tanstack/react-table'

import { useCurrencyFormat } from '../../hooks'

import LiquidationBar from '../LiquidationBar'

import { Trade } from '../../types'

interface Props {
  row: Row<Trade>
}

const LiquidationCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  return (
    <div className="flex w-full flex-col items-end gap-2">
      <p>{formatCurrency(row.original.liquidation_price, { decimalPlaces: 0 })}</p>
      <LiquidationBar data={row.original} />
    </div>
  )
}

export default LiquidationCell
