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
}

const Cell = ({
  value,
  colorCoded = true,
  percentage = false,
  className = "",
  decimals = 0,
  precision = 2,
}: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  if (value !== 0 && !value) {
    return <span className={cn("text-muted-foreground", className)}>--/--</span>
  }

  const numberValue = Number(value)

  const formattedVal = percentage
    ? formatPercentage(numberValue, { decimals })
    : formatCurrency(numberValue, { decimals: 1, abbreviate: true, precision })

  if (colorCoded)
    return (
      <span
        className={cn(
          {
            "text-destructive-foreground": numberValue < 0,
            "text-muted-foreground": numberValue === 0,
            "text-positive-foreground": numberValue > 0,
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
