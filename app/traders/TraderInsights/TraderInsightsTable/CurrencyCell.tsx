'use client'

import React from 'react'

import { useCurrencyFormat } from '../../../../hooks'

interface Props {
  vol: number
  orders: number
}

const CurrencyCell = ({ vol, orders }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  return (
    <div className="flex flex-col items-end">
      <p>{formatCurrency(vol)}</p>
      <p className="text-text-muted">{`${orders} Order${orders === 1 ? '' : 's'}`}</p>
    </div>
  )
}

export default CurrencyCell
