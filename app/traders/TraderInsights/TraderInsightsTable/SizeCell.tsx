import React from 'react'
import { Row } from '@tanstack/react-table'

import { useCurrencyFormat } from '../../../../hooks'

import { Trade } from '../../../../types'

interface Props {
  row: Row<Trade>
}

const SizeCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  return (
    <div className="flex items-center gap-x-1 divide-x divide-border">
      <p>{formatCurrency(row.original.size, {})}</p>
      <p className="pl-1">{row.original.leverage.toFixed(1)}x</p>
    </div>
  )
}

export default SizeCell
