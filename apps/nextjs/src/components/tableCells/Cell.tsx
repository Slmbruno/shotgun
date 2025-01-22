"use client"

import React from "react"

import { useCurrencyFormatter, useIsDesktop } from "../../hooks"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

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
  precision = 2,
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
            ["text-[#E34F52]"]: numberValue < 0,
            ["text-text-muted"]: numberValue === 0,
            ["text-[#60CA8B]"]: numberValue > 0,
          },
          className
        )}
      >
        {percentage
          ? formatPercentage(numberValue)
          : formatCurrency(numberValue, {
              decimalPlaces: decimals,
              abbreviate: true,
              precision: precision,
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
            precision: precision,
          })}
    </p>
  )
}

export default Cell
