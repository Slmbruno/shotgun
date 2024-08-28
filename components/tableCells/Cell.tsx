'use client'

import React from 'react'

import { useCurrencyFormat } from '../../hooks'

import { cn } from '../../utils'
import { formatPercentage } from '../../utils/format'

interface Props {
  value?: string | number | null
  percentage?: boolean
  className?: string
  colorCoded?: boolean
}

const Cell = ({ value, colorCoded = true, percentage = false, className = '' }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  if (!value && value !== 0) {
    return <p className={cn('text-text-muted', className)}>--/--</p>
  }

  const numberValue = Number(value)

  if (colorCoded)
    return (
      <p
        className={cn(
          {
            ['text-loss-light']: numberValue < 0,
            ['text-text-muted']: numberValue === 0,
            ['text-profit-light']: numberValue > 0,
          },
          className
        )}
      >
        {percentage
          ? formatPercentage(numberValue)
          : formatCurrency(numberValue, { allowNegatives: true, decimalPlaces: 0 })}
      </p>
    )

  return (
    <p className={className}>
      {percentage
        ? formatPercentage(numberValue)
        : formatCurrency(numberValue, { allowNegatives: true, decimalPlaces: 0 })}
    </p>
  )
}

export default Cell
