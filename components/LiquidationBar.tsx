'use client'

import React from 'react'
import { Row } from '@tanstack/react-table'

import { cn } from '../utils'
import { Trade } from '../types'

function calculateHealthPercentage(
  isLong: boolean,
  entryPrice: number,
  liqPrice: number,
  currPrice: number
): number {
  if (isLong) {
    // If current price is at or below liquidation price, health percentage is 0%
    if (currPrice <= liqPrice) return 0

    // If current price is at or above entry price, health percentage is 100%
    if (currPrice >= entryPrice) return 100

    // Calculate the health percentage linearly between 0% and 100%
    const healthPercentage = (1 - (entryPrice - currPrice) / (entryPrice - liqPrice)) * 100

    return healthPercentage
  }

  // If current price is at or higher liquidation price, health percentage is 0%
  if (currPrice >= liqPrice) return 0

  // If current price is at or below entry price, health percentage is 100%
  if (currPrice <= entryPrice) return 100

  // Calculate the health percentage linearly between 0% and 100%
  const healthPercentage = (1 - (entryPrice - currPrice) / (entryPrice - liqPrice)) * 100

  return healthPercentage
}

interface Props {
  row: Row<Trade>
}

const LiquidationBar = ({ row }: Props) => {
  const { index_token, liquidation_price, average_price, is_long } = row.original

  const healthPercentage = calculateHealthPercentage(
    is_long,
    average_price,
    liquidation_price,
    index_token.price
  )

  console.log('healthPercentage', healthPercentage)
  console.log('Curr Price', index_token.price)

  return (
    <div className="h-1 w-full rounded-full bg-[#21263D]">
      <div
        style={{ width: `${healthPercentage}%` }}
        className={cn(
          'h-full',
          healthPercentage < 10
            ? 'bg-[#E57070]'
            : healthPercentage < 30
              ? 'bg-progress'
              : 'bg-[#80C69A]'
        )}
      />
    </div>
  )
}

export default LiquidationBar
