"use client"

import React from "react"

import { useCurrencyFormatter, useIsDesktop } from "../../hooks"

import { cn } from "../../utils"
import { formatPercentage } from "../../utils/format"

interface Props {
  value?: string | number | null
  percentage?: boolean
  className?: string
  colorCoded?: boolean
  decimals?: number
  precision?: number
}

const Cell = ({
  value,
  colorCoded = true,
  percentage = false,
  className = "",
  decimals = 0,
}: Props) => {
  const isDesktop = useIsDesktop()

  const { formatCurrency } = useCurrencyFormatter()

  if (!value && value !== 0) {
    return <p className={cn("text-text-muted", className)}>--/--</p>
  }

  const numberValue = Number(value)

  if (colorCoded)
    return (
      <p
        className={cn(
          {
            ["text-destructive-light"]: numberValue < 0,
            ["text-text-muted"]: numberValue === 0,
            ["text-profit-light"]: numberValue > 0,
          },
          className
        )}
      >
        {percentage
          ? formatPercentage(numberValue)
          : formatCurrency(numberValue, {
              decimalPlaces: decimals,
              abbreviate: true,
              precision: 2,
            })}
      </p>
    )

  return (
    <p className={className}>
      {percentage
        ? formatPercentage(numberValue)
        : formatCurrency(numberValue, {
            decimalPlaces: decimals,
            abbreviate: !isDesktop,
            precision: 2,
          })}
    </p>
  )
}

export default Cell
