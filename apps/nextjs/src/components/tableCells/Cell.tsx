"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

interface Props {
  value?: string | number | null
  percentage?: boolean
  className?: string
  colorCoded?: boolean
  decimals?: number
  precision?: number
  signed?: boolean
}

const Cell = ({
  value,
  colorCoded = true,
  percentage = false,
  className = "",
  decimals = 0,
  precision = 2,
  signed = false,
}: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  if (value !== 0 && !value) {
    return <span className={cn("text-foreground-tertiary", className)}>--/--</span>
  }

  const numberValue = Number(value)

  const formattedVal = percentage
    ? formatPercentage(numberValue, { decimals, abbreviate: true, signed })
    : formatCurrency(numberValue, { decimals, abbreviate: true, precision, signed })

  if (colorCoded)
    return (
      <span
        className={cn(
          {
            "text-destructive": numberValue < 0,
            "text-foreground-tertiary": numberValue === 0,
            "text-positive": numberValue > 0,
          },
          className
        )}
      >
        {formattedVal}
      </span>
    )

  return <span className={className}>{formattedVal}</span>
}

export default Cell
