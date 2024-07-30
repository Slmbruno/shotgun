'use client'

import React from 'react'
import { Row } from '@tanstack/react-table'

import { useCurrencyFormat } from '../../hooks'

import { Image } from '../ui'
import { Trade } from '../../types'

interface Props {
  row: Row<Trade>
}

const EntryCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  return (
    <div className="flex shrink-0 items-center">
      <p className={`${row.original.is_long ? 'text-profit-light' : 'text-loss-light'}`}>
        {row.original.is_long ? 'L' : 'S'}
      </p>

      <div className="mx-1.5 h-3 w-px bg-background-surface3" />

      <Image
        alt=""
        src={row.original.index_token.image || ''}
        className="size-[14px] shrink-0 rounded-full border border-border"
      />

      <p className="ml-1">{row.original.index_token.denom}</p>

      <div className="mx-1.5 h-3 w-px bg-background-surface3" />

      <p>{formatCurrency(row.original.average_price, { shortenLongNumbers: true })}</p>
    </div>
  )
}

export default EntryCell
